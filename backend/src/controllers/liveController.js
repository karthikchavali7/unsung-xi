const { getCurrentMatches } = require('../services/cricapi');

exports.getLive = async (req, res, next) => {
  try {
    const matches = await getCurrentMatches();
    const live = matches.map(m => ({
      id: m.id,
      name: m.name,
      status: m.status,
      teams: m.teams || [],
      score: m.score || [],
      matchType: m.matchType,
      dateTimeGMT: m.dateTimeGMT,
      matchStarted: m.matchStarted,
      matchEnded: m.matchEnded,
    }));
    res.json({ matches: live, fetchedAt: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
};

exports.triggerSync = async (req, res, next) => {
  try {
    res.json({ message: 'Sync started' });
  } catch (err) {
    next(err);
  }
};