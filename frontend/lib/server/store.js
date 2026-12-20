// Data access for pages and API routes. Uses MongoDB when MONGODB_URI is set;
// otherwise serves the built-in sample heroes read-only ("demo mode").
import crypto from 'crypto';
import mongoose from 'mongoose';
import { connect, hasDatabase } from './db';
import { Match, Vote, Hit } from './models';
import demoRaw from './demoData.json';
import { computeHeroScore, computeSignals, roleOf, FORMATS, SIGNALS } from '../heroScore';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const mode = () => (hasDatabase() ? 'live' : 'demo');

const SORTS = {
  votes: { votes: -1, heroScore: -1, _id: -1 },
  score: { heroScore: -1, votes: -1, _id: -1 },
  recent: { createdAt: -1, _id: -1 },
};

// Plain JSON-safe objects for pages and responses.
const plain = doc => (doc ? JSON.parse(JSON.stringify(doc)) : null);

const DEMO = demoRaw.map((d, i) => {
  const { total, breakdown } = computeHeroScore(d);
  const created = new Date(Date.UTC(2026, 0, 10 + i)).toISOString();
  return {
    _id: `demo-${i + 1}`,
    ...d,
    heroScore: total,
    heroBreakdown: breakdown,
    signals: computeSignals(d),
    submittedBy: 'sample',
    createdAt: created,
    updatedAt: created,
  };
});

function demoFilter({ format, signal, q }) {
  const needle = (q || '').toLowerCase();
  return DEMO.filter(m =>
    (!format || m.format === format) &&
    (!signal || m.signals.includes(signal)) &&
    (!needle || m.player.toLowerCase().includes(needle) || m.teams.toLowerCase().includes(needle)));
}

function demoSort(list, sort) {
  const keys = Object.entries(SORTS[sort] || SORTS.votes);
  return [...list].sort((a, b) => {
    for (const [k, dir] of keys) {
      if (a[k] === b[k]) continue;
      return a[k] > b[k] ? dir : -dir;
    }
    return 0;
  });
}

const isId = id => typeof id === 'string' && mongoose.isValidObjectId(id) && /^[0-9a-f]{24}$/i.test(id);

export async function listMatches({ format, signal, q, sort = 'votes', page = 1, limit = 12 }) {
  if (format && !FORMATS.includes(format)) throw new HttpError(400, 'Unknown format');
  if (signal && !SIGNALS.includes(signal)) throw new HttpError(400, 'Unknown signal');

  if (!hasDatabase()) {
    const all = demoSort(demoFilter({ format, signal, q }), sort);
    return {
      matches: all.slice((page - 1) * limit, page * limit),
      pagination: { total: all.length, page, pages: Math.ceil(all.length / limit) },
    };
  }

  await connect();
  const filter = {};
  if (format) filter.format = format;
  if (signal) filter.signals = signal;
  if (q) filter.$text = { $search: q };
  const [matches, total] = await Promise.all([
    Match.find(filter).sort(SORTS[sort] || SORTS.votes).skip((page - 1) * limit).limit(limit).lean(),
    Match.countDocuments(filter),
  ]);
  return { matches: plain(matches), pagination: { total, page, pages: Math.ceil(total / limit) } };
}

export async function getMatch(id) {
  if (!hasDatabase()) return DEMO.find(m => m._id === id) || null;
  if (!isId(id)) return null;
  await connect();
  return plain(await Match.findById(id).lean());
}

export async function createMatch(data) {
  if (!hasDatabase()) throw new HttpError(503, 'Submissions open once the database is connected.');
  await connect();
  const { total, breakdown } = computeHeroScore(data);
  const doc = await Match.create({
    ...data,
    heroScore: total,
    heroBreakdown: breakdown,
    signals: computeSignals(data),
    votes: 0,
    submittedBy: 'community',
  });
  return plain(doc.toObject());
}

const voterKey = (ip, id) =>
  crypto.createHash('sha256').update(`unsung-xi:${ip}:${id}`).digest('hex');

// 'up' counts one vote for this voter; 'down' takes that same vote back.
export async function vote(id, direction, ip) {
  if (!hasDatabase()) throw new HttpError(503, 'Voting opens once the database is connected.');
  if (!isId(id)) throw new HttpError(404, 'Match not found');
  await connect();
  const match = await Match.findById(id).select('votes').lean();
  if (!match) throw new HttpError(404, 'Match not found');

  const voter = voterKey(ip, id);
  let inc = 0;
  if (direction === 'up') {
    try {
      await Vote.create({ matchId: id, voter });
      inc = 1;
    } catch (e) {
      if (e.code !== 11000) throw e;
    }
  } else {
    const { deletedCount } = await Vote.deleteOne({ matchId: id, voter });
    inc = deletedCount ? -1 : 0;
  }
  if (!inc) return { votes: match.votes, voted: direction === 'up' };
  const updated = await Match.findByIdAndUpdate(id, { $inc: { votes: inc } }, { new: true }).select('votes').lean();
  return { votes: updated.votes, voted: inc > 0 };
}

export async function deleteMatch(id) {
  if (!hasDatabase()) throw new HttpError(503, 'No database connected.');
  if (!isId(id)) throw new HttpError(404, 'Match not found');
  await connect();
  const res = await Match.findByIdAndDelete(id);
  if (!res) throw new HttpError(404, 'Match not found');
  await Vote.deleteMany({ matchId: id });
}

// Returns false when the key has used up its allowance for the last hour.
export async function rateLimit(key, max) {
  if (!hasDatabase()) return true;
  await connect();
  const since = new Date(Date.now() - 3600 * 1000);
  const used = await Hit.countDocuments({ key, at: { $gte: since } });
  if (used >= max) return false;
  await Hit.create({ key });
  return true;
}

export async function leaderboard() {
  const group = list => {
    const by = new Map();
    list.forEach(m => {
      const p = by.get(m.player) || { player: m.player, appearances: 0, sum: 0, totalVotes: 0, formats: new Set(), topScore: 0 };
      p.appearances++; p.sum += m.heroScore; p.totalVotes += m.votes || 0;
      p.formats.add(m.format); p.topScore = Math.max(p.topScore, m.heroScore);
      by.set(m.player, p);
    });
    return [...by.values()]
      .map(p => ({ player: p.player, appearances: p.appearances, avgHeroScore: Math.round((p.sum / p.appearances) * 10) / 10,
        totalVotes: p.totalVotes, formats: [...p.formats], topScore: p.topScore }))
      .sort((a, b) => b.avgHeroScore - a.avgHeroScore || b.totalVotes - a.totalVotes)
      .slice(0, 25);
  };
  if (!hasDatabase()) return group(DEMO);

  await connect();
  const rows = await Match.aggregate([
    { $group: { _id: '$player', appearances: { $sum: 1 }, avgHeroScore: { $avg: '$heroScore' },
      totalVotes: { $sum: '$votes' }, formats: { $addToSet: '$format' }, topScore: { $max: '$heroScore' } } },
    { $sort: { avgHeroScore: -1, totalVotes: -1 } },
    { $limit: 25 },
    { $project: { _id: 0, player: '$_id', appearances: 1, avgHeroScore: { $round: ['$avgHeroScore', 1] },
      totalVotes: 1, formats: 1, topScore: 1 } },
  ]);
  return plain(rows);
}

const escapeRegex = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function player(name) {
  const clean = String(name || '').trim();
  if (!clean || clean.length > 80) return null;
  let matches;
  if (!hasDatabase()) {
    matches = DEMO.filter(m => m.player.toLowerCase() === clean.toLowerCase())
      .sort((a, b) => b.heroScore - a.heroScore);
  } else {
    await connect();
    matches = plain(await Match.find({ player: new RegExp(`^${escapeRegex(clean)}$`, 'i') })
      .sort({ heroScore: -1 }).limit(100).lean());
  }
  if (!matches.length) return null;
  const signalFrequency = { economy: 0, partnership: 0, fielding: 0, dots: 0 };
  matches.forEach(m => (m.signals || []).forEach(s => { if (s in signalFrequency) signalFrequency[s]++; }));
  return {
    player: matches[0].player,
    totalMatches: matches.length,
    avgHeroScore: Math.round(matches.reduce((s, m) => s + m.heroScore, 0) / matches.length),
    totalVotes: matches.reduce((s, m) => s + (m.votes || 0), 0),
    formats: [...new Set(matches.map(m => m.format))],
    signalFrequency,
    matches,
  };
}

// The Unsung XI: the eleven best distinct players, each by their best
// performance, ranked on hero score with community votes as a tie-breaker.
const ROLE_ORDER = { Batter: 0, 'All-rounder': 1, Fielder: 2, Utility: 3, Bowler: 4 };

export async function pickXI({ format } = {}) {
  if (format && !FORMATS.includes(format)) throw new HttpError(400, 'Unknown format');
  let pool;
  if (!hasDatabase()) {
    pool = DEMO.filter(m => !format || m.format === format);
  } else {
    await connect();
    pool = plain(await Match.aggregate([
      { $match: format ? { format } : {} },
      { $sort: { heroScore: -1, votes: -1 } },
      { $group: { _id: { $toLower: '$player' }, best: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$best' } },
      { $sort: { heroScore: -1, votes: -1 } },
      { $limit: 11 },
    ]));
  }
  const best = new Map();
  pool.forEach(m => {
    const k = m.player.toLowerCase();
    const cur = best.get(k);
    if (!cur || m.heroScore > cur.heroScore || (m.heroScore === cur.heroScore && m.votes > cur.votes)) best.set(k, m);
  });
  const picked = [...best.values()]
    .sort((a, b) => b.heroScore - a.heroScore || (b.votes || 0) - (a.votes || 0))
    .slice(0, 11)
    .map(m => ({ ...m, role: roleOf(m) }));
  const captainId = picked[0]?._id || null;
  const team = picked.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || b.heroScore - a.heroScore);
  return { team, captainId, openSlots: Math.max(0, 11 - team.length) };
}

export async function stats() {
  if (!hasDatabase()) {
    return { heroes: DEMO.length, players: new Set(DEMO.map(m => m.player)).size,
      votes: DEMO.reduce((s, m) => s + m.votes, 0) };
  }
  await connect();
  const [agg] = await Match.aggregate([
    { $group: { _id: null, heroes: { $sum: 1 }, votes: { $sum: '$votes' }, players: { $addToSet: { $toLower: '$player' } } } },
    { $project: { _id: 0, heroes: 1, votes: 1, players: { $size: '$players' } } },
  ]);
  return agg || { heroes: 0, players: 0, votes: 0 };
}
