const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  player: { type: String, required: true, trim: true },
  format: { type: String, enum: ['Test', 'ODI', 'T20I', 'IPL'], required: true },
  teams: { type: String, required: true, trim: true },
  result: { type: String, trim: true },

  // Batting
  runs: { type: Number, default: 0, min: 0 },
  ballsFaced: { type: Number, default: 0, min: 0 },
  partnershipRuns: { type: Number, default: 0, min: 0 },
  wasTopScorer: { type: Boolean, default: false },

  // Bowling
  overs: { type: Number, default: 0, min: 0 },
  runsConceded: { type: Number, default: 0, min: 0 },
  wickets: { type: Number, default: 0, min: 0 },
  dotBalls: { type: Number, default: 0, min: 0 },

  // Fielding
  catches: { type: Number, default: 0, min: 0 },
  runOuts: { type: Number, default: 0, min: 0 },

  // Hero analysis
  why: { type: String, trim: true },
  heroScore: { type: Number, default: 0 },
  heroBreakdown: {
    economy: { type: Number, default: 0 },
    partnership: { type: Number, default: 0 },
    fielding: { type: Number, default: 0 },
    dots: { type: Number, default: 0 },
  },
  signals: [{ type: String, enum: ['economy', 'partnership', 'fielding', 'dots'] }],

  // Community
  votes: { type: Number, default: 0 },
  submittedBy: { type: String, default: 'community' },
}, {
  timestamps: true,
});

matchSchema.index({ format: 1 });
matchSchema.index({ heroScore: -1 });
matchSchema.index({ votes: -1 });
matchSchema.index({ player: 'text', teams: 'text' });

module.exports = mongoose.model('Match', matchSchema);
