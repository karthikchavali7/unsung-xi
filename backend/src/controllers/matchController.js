const Match = require('../models/Match');
const { computeHeroScore, computeSignals } = require('../utils/heroScore');

// GET /api/matches
exports.getMatches = async (req, res, next) => {
  try {
    const { format, signal, sort = 'votes', page = 1, limit = 20, q } = req.query;
    const filter = {};
    if (format) filter.format = format;
    if (signal) filter.signals = signal;
    if (q) filter.$text = { $search: q };

    const sortMap = {
      votes: { votes: -1 },
      score: { heroScore: -1 },
      recent: { createdAt: -1 },
    };

    const matches = await Match.find(filter)
      .sort(sortMap[sort] || sortMap.votes)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Match.countDocuments(filter);

    res.json({
      matches,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/matches/:id
exports.getMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    next(err);
  }
};

// POST /api/matches
exports.createMatch = async (req, res, next) => {
  try {
    const data = req.body;
    const { total, breakdown } = computeHeroScore(data);
    const signals = computeSignals(data);

    const match = await Match.create({
      ...data,
      heroScore: total,
      heroBreakdown: breakdown,
      signals,
    });

    res.status(201).json(match);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
};

// PATCH /api/matches/:id/vote
exports.voteMatch = async (req, res, next) => {
  try {
    const { direction } = req.body; // 'up' or 'down'
    const inc = direction === 'up' ? 1 : -1;
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { $inc: { votes: inc } },
      { new: true }
    );
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ votes: match.votes });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/matches/:id
exports.deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    next(err);
  }
};
