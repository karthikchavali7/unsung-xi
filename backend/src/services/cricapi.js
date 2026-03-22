const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));

const BASE = 'https://api.cricapi.com/v1';
const KEY = process.env.CRICAPI_KEY;

async function cricFetch(endpoint, params = {}) {
  const qs = new URLSearchParams({ apikey: KEY, offset: 0, ...params }).toString();
  const url = `${BASE}/${endpoint}?${qs}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'success') throw new Error(`CricAPI error: ${data.status}`);
  return data;
}

async function getCurrentMatches() {
  const data = await cricFetch('currentMatches');
  return data.data || [];
}

async function getRecentMatches() {
  // currentMatches has both live AND recently completed — use it instead of matches
  const data = await cricFetch('currentMatches');
  const all = data.data || [];
  return all.filter(m => m.matchEnded === true);
}

async function getScorecard(matchId) {
  const data = await cricFetch('match_scorecard', { id: matchId });
  return data.data || null;
}

module.exports = { getCurrentMatches, getRecentMatches, getScorecard };