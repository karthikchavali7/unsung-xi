const { computeHeroScore, computeSignals } = require('../utils/heroScore');

const FORMAT_MAP = {
  't20': 'T20I', 't20i': 'T20I',
  'odi': 'ODI', 'one day international': 'ODI',
  'test': 'Test', 'test match': 'Test',
  'ipl': 'IPL', 'indian premier league': 'IPL',
};

function normaliseFormat(raw = '') {
  const lower = raw.toLowerCase();
  for (const [key, val] of Object.entries(FORMAT_MAP)) {
    if (lower.includes(key)) return val;
  }
  return 'ODI';
}

function parseBatting(innings) {
  const batters = [];
  if (!innings || !innings.batting) return batters;
  let topRuns = 0;
  innings.batting.forEach(b => {
    const runs = parseInt(b.r) || 0;
    if (runs > topRuns) topRuns = runs;
  });
  innings.batting.forEach(b => {
    batters.push({
      name: b.batsman?.name || b.name || 'Unknown',
      runs: parseInt(b.r) || 0,
      balls: parseInt(b.b) || 0,
      wasTopScorer: (parseInt(b.r) || 0) === topRuns,
    });
  });
  return batters;
}

function parseBowling(innings) {
  const bowlers = [];
  if (!innings || !innings.bowling) return bowlers;
  innings.bowling.forEach(b => {
    const oversStr = String(b.o || '0');
    const [mainOvers, balls] = oversStr.split('.').map(Number);
    const overs = mainOvers + (balls ? balls / 6 : 0);
    bowlers.push({
      name: b.bowler?.name || b.name || 'Unknown',
      overs: Math.round(overs * 10) / 10,
      runsConceded: parseInt(b.r) || 0,
      wickets: parseInt(b.w) || 0,
      dotBalls: parseInt(b.dots) || parseInt(b.d) || 0,
    });
  });
  const maxWk = Math.max(...bowlers.map(b => b.wickets), 0);
  if (maxWk > 0) bowlers.forEach(b => { if (b.wickets === maxWk) b.wasTopWicketTaker = true; });
  return bowlers;
}

function mergePlayerStats(scorecard, format) {
  const players = {};
  (scorecard.scorecard || []).forEach(innings => {
    parseBatting(innings).forEach(b => {
      if (!players[b.name]) players[b.name] = { name: b.name, format, runs: 0, ballsFaced: 0, partnershipRuns: 0, wasTopScorer: false, overs: 0, runsConceded: 0, wickets: 0, dotBalls: 0, catches: 0, runOuts: 0 };
      players[b.name].runs += b.runs;
      players[b.name].ballsFaced += b.balls;
      players[b.name].partnershipRuns += b.runs;
      if (b.wasTopScorer) players[b.name].wasTopScorer = true;
    });
    parseBowling(innings).forEach(b => {
      if (!players[b.name]) players[b.name] = { name: b.name, format, runs: 0, ballsFaced: 0, partnershipRuns: 0, wasTopScorer: false, overs: 0, runsConceded: 0, wickets: 0, dotBalls: 0, catches: 0, runOuts: 0 };
      players[b.name].overs += b.overs;
      players[b.name].runsConceded += b.runsConceded;
      players[b.name].wickets += b.wickets;
      players[b.name].dotBalls += b.dotBalls;
    });
  });
  return Object.values(players);
}

function extractUnsungHero(scorecard, matchInfo) {
  const format = normaliseFormat(matchInfo?.matchType || '');
  const players = mergePlayerStats(scorecard, format);
  const scored = players.map(p => {
    const { total, breakdown } = computeHeroScore(p);
    const signals = computeSignals(p);
    return { ...p, heroScore: total, heroBreakdown: breakdown, signals };
  });
  const candidates = scored.filter(p => !p.wasTopScorer);
  candidates.sort((a, b) => b.heroScore - a.heroScore);
  return candidates[0] || null;
}

module.exports = { extractUnsungHero, normaliseFormat };