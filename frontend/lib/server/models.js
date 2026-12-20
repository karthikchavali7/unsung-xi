import mongoose from 'mongoose';

const { Schema } = mongoose;

const matchSchema = new Schema({
  // CricAPI match id, set only on auto-synced heroes, so a match is saved once.
  cricapiId: { type: String, trim: true },

  player: { type: String, required: true, trim: true, maxlength: 80 },
  format: { type: String, enum: ['Test', 'ODI', 'T20I', 'IPL'], required: true },
  teams: { type: String, required: true, trim: true, maxlength: 120 },
  result: { type: String, trim: true, maxlength: 160 },
  matchDate: { type: Date },

  runs: { type: Number, default: 0, min: 0 },
  ballsFaced: { type: Number, default: 0, min: 0 },
  partnershipRuns: { type: Number, default: 0, min: 0 },
  wasTopScorer: { type: Boolean, default: false },

  overs: { type: Number, default: 0, min: 0 },
  runsConceded: { type: Number, default: 0, min: 0 },
  wickets: { type: Number, default: 0, min: 0 },
  dotBalls: { type: Number, default: 0, min: 0 },

  catches: { type: Number, default: 0, min: 0 },
  runOuts: { type: Number, default: 0, min: 0 },

  why: { type: String, trim: true, maxlength: 1000 },
  heroScore: { type: Number, default: 0 },
  heroBreakdown: {
    economy: { type: Number, default: 0 },
    partnership: { type: Number, default: 0 },
    fielding: { type: Number, default: 0 },
    dots: { type: Number, default: 0 },
  },
  signals: [{ type: String, enum: ['economy', 'partnership', 'fielding', 'dots'] }],

  votes: { type: Number, default: 0 },
  submittedBy: { type: String, default: 'community' },
}, { timestamps: true });

matchSchema.index({ cricapiId: 1 }, { unique: true, sparse: true });
matchSchema.index({ format: 1 });
matchSchema.index({ heroScore: -1 });
matchSchema.index({ votes: -1 });
matchSchema.index({ player: 'text', teams: 'text' });

// One row per counted upvote. The unique index means one vote per voter per
// match, even across serverless instances.
const voteSchema = new Schema({
  matchId: { type: Schema.Types.ObjectId, required: true },
  voter: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
voteSchema.index({ matchId: 1, voter: 1 }, { unique: true });

// Rate-limit hits, removed automatically after an hour.
const hitSchema = new Schema({
  key: { type: String, required: true },
  at: { type: Date, default: Date.now },
});
hitSchema.index({ at: 1 }, { expireAfterSeconds: 3600 });
hitSchema.index({ key: 1, at: -1 });

export const Match = mongoose.models.Match || mongoose.model('Match', matchSchema);
export const Vote = mongoose.models.Vote || mongoose.model('Vote', voteSchema);
export const Hit = mongoose.models.Hit || mongoose.model('Hit', hitSchema);
