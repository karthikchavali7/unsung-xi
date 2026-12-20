import crypto from 'crypto';
import { HttpError } from './store';
import { oversToBalls } from '../heroScore';

export const str = v => (typeof v === 'string' ? v.trim() : '');

export function clampInt(v, min, max, fallback) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const num = (v, max) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
};

// Vercel puts the real client address first in x-forwarded-for.
export function clientIp(req) {
  const real = req.headers['x-real-ip'];
  if (typeof real === 'string' && real) return real;
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

// Only these fields can come from a visitor. Votes, author, score and sync
// fields are always set by the server.
export function pickSubmission(body = {}) {
  const data = {
    player: str(body.player).slice(0, 80),
    format: str(body.format),
    teams: str(body.teams).slice(0, 120),
    result: str(body.result).slice(0, 160),
    why: str(body.why).slice(0, 1000),
    runs: num(body.runs, 500),
    ballsFaced: num(body.ballsFaced, 1000),
    partnershipRuns: num(body.partnershipRuns, 500),
    wasTopScorer: body.wasTopScorer === true,
    overs: num(body.overs, 100),
    runsConceded: num(body.runsConceded, 500),
    wickets: num(body.wickets, 10),
    dotBalls: num(body.dotBalls, 600),
    catches: num(body.catches, 10),
    runOuts: num(body.runOuts, 10),
  };
  const errors = [];
  if (!data.player) errors.push('Player name is required.');
  if (!data.teams) errors.push('Teams are required.');
  if (!['Test', 'ODI', 'T20I', 'IPL'].includes(data.format)) errors.push('Pick a format.');
  if (Math.round((data.overs % 1) * 10) > 5) errors.push('Overs use cricket notation: 3.4 means 3 overs and 4 balls.');
  if (data.dotBalls > oversToBalls(data.overs)) errors.push('Dot balls can’t be more than the balls bowled.');
  return { data, errors };
}

export function isAdmin(req) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return false;
  const given = String(req.headers['x-admin-key'] || '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Wraps an API route: method check and consistent JSON errors.
export function route(handlers) {
  return async (req, res) => {
    const fn = handlers[req.method];
    if (!fn) {
      res.setHeader('Allow', Object.keys(handlers).join(', '));
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      await fn(req, res);
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      console.error('[api]', req.method, req.url, err);
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  };
}
