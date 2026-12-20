import { computeHeroScore, computeSignals, oversToBalls } from '../heroScore';

const FORMAT_MAP = [
  ['indian premier league', 'IPL'], ['ipl', 'IPL'],
  ['t20i', 'T20I'], ['t20', 'T20I'],
  ['one day international', 'ODI'], ['odi', 'ODI'],
  ['test', 'Test'],
];

export function normaliseFormat(matchType = '', name = '') {
  const lower = `${matchType} ${name}`.toLowerCase();
  for (const [key, val] of FORMAT_MAP) if (lower.includes(key)) return val;
  return 'ODI';
}

const int = v => parseInt(v, 10) || 0;
const keyOf = (ref, fallback) => ref?.id || ref?.name || fallback || 'Unknown';
const ballsToOvers = balls => Number(`${Math.floor(balls / 6)}.${balls % 6}`);

function emptyPlayer(name, format) {
  return { name, format, runs: 0, ballsFaced: 0, partnershipRuns: 0, wasTopScorer: false,
    balls: 0, runsConceded: 0, wickets: 0, dotBalls: 0, catches: 0, runOuts: 0 };
}

// Merges one player's batting, bowling and fielding across all innings of a
// CricAPI match_scorecard.
export function mergePlayerStats(scorecard, format) {
  const players = new Map();
  const get = (key, name) => {
    if (!players.has(key)) players.set(key, emptyPlayer(name, format));
    return players.get(key);
  };

  (scorecard?.scorecard || []).forEach(inn => {
    const batting = Array.isArray(inn.batting) ? inn.batting : [];
    const top = Math.max(0, ...batting.map(b => int(b.r)));
    batting.forEach(b => {
      const p = get(keyOf(b.batsman, b.name), b.batsman?.name || b.name);
      p.runs += int(b.r);
      p.ballsFaced += int(b.b);
      if (top > 0 && int(b.r) === top) p.wasTopScorer = true;
      // The scorecard has no partnership data, so partnershipRuns stays 0
      // rather than guessing.
    });
    (Array.isArray(inn.bowling) ? inn.bowling : []).forEach(b => {
      const p = get(keyOf(b.bowler, b.name), b.bowler?.name || b.name);
      p.balls += oversToBalls(b.o);
      p.runsConceded += int(b.r);
      p.wickets += int(b.w);
      p.dotBalls += int(b.dots); // not in CricAPI's feed today, so usually 0
    });
    (Array.isArray(inn.catching) ? inn.catching : []).forEach(c => {
      const p = get(keyOf(c.catcher, c.name), c.catcher?.name || c.name);
      p.catches += int(c.catch) + int(c.stumped);
      p.runOuts += int(c.runout);
    });
  });

  return [...players.values()].map(({ balls, ...p }) => ({ ...p, overs: ballsToOvers(balls) }));
}

export function extractUnsungHero(scorecard, matchInfo = {}) {
  const format = normaliseFormat(matchInfo.matchType, matchInfo.name);
  const scored = mergePlayerStats(scorecard, format)
    .filter(p => p.name && p.name !== 'Unknown' && !p.wasTopScorer)
    .map(p => {
      const { total, breakdown } = computeHeroScore(p);
      return { ...p, heroScore: total, heroBreakdown: breakdown, signals: computeSignals(p) };
    })
    .sort((a, b) => b.heroScore - a.heroScore);
  return scored[0] || null;
}
