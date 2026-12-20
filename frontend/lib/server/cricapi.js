const BASE = 'https://api.cricapi.com/v1';

export const hasCricApi = () => Boolean(process.env.CRICAPI_KEY);

async function cricFetch(endpoint, params = {}) {
  const qs = new URLSearchParams({ apikey: process.env.CRICAPI_KEY, offset: 0, ...params }).toString();
  const res = await fetch(`${BASE}/${endpoint}?${qs}`, { signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (data.status !== 'success') throw new Error(`CricAPI: ${data.reason || data.status}`);
  return data;
}

// Live scores are cached for a minute per instance so page views don't eat
// the CricAPI daily quota.
let liveCache = { at: 0, data: null };

export async function getCurrentMatches() {
  if (liveCache.data && Date.now() - liveCache.at < 60_000) return liveCache.data;
  const data = (await cricFetch('currentMatches')).data || [];
  liveCache = { at: Date.now(), data };
  return data;
}

export async function getRecentMatches() {
  return (await getCurrentMatches()).filter(m => m.matchEnded === true);
}

export async function getScorecard(matchId) {
  return (await cricFetch('match_scorecard', { id: matchId })).data || null;
}
