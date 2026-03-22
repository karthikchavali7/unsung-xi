const Match = require('../models/Match');

// GET /api/players/leaderboard
exports.getLeaderboard = async (req, res, next) => {
  try {
    const leaderboard = await Match.aggregate([
      {
        $group: {
          _id: '$player',
          appearances: { $sum: 1 },
          avgHeroScore: { $avg: '$heroScore' },
          totalVotes: { $sum: '$votes' },
          formats: { $addToSet: '$format' },
          topScore: { $max: '$heroScore' },
        },
      },
      { $sort: { avgHeroScore: -1 } },
      { $limit: 20 },
      {
        $project: {
          player: '$_id',
          appearances: 1,
          avgHeroScore: { $round: ['$avgHeroScore', 1] },
          totalVotes: 1,
          formats: 1,
          topScore: 1,
          _id: 0,
        },
      },
    ]);

    res.json(leaderboard);
  } catch (err) {
    next(err);
  }
};

// GET /api/players/:name
exports.getPlayer = async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params.name);
    const matches = await Match.find({ player: new RegExp(name, 'i') })
      .sort({ heroScore: -1 });

    if (!matches.length) return res.status(404).json({ error: 'Player not found' });

    const stats = {
      player: matches[0].player,
      totalMatches: matches.length,
      avgHeroScore: Math.round(matches.reduce((s, m) => s + m.heroScore, 0) / matches.length),
      totalVotes: matches.reduce((s, m) => s + m.votes, 0),
      formats: [...new Set(matches.map(m => m.format))],
      signalFrequency: { economy: 0, partnership: 0, fielding: 0, dots: 0 },
      matches,
    };

    matches.forEach(m => m.signals.forEach(s => stats.signalFrequency[s]++));

    res.json(stats);
  } catch (err) {
    next(err);
  }
};
