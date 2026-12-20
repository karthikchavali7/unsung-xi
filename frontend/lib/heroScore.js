// Hero score: shared by the browser (live preview) and the API (saved score),
// so both always agree.

export const FORMATS = ['Test', 'ODI', 'T20I', 'IPL'];
export const SIGNALS = ['economy', 'partnership', 'fielding', 'dots'];
export const FORMAT_PAR = { Test: 3.0, ODI: 5.5, T20I: 8.5, IPL: 9.0 };
export const SIGNAL_MAX = { economy: 30, partnership: 25, fielding: 25, dots: 20 };

const n = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);

// Cricket overs: "3.4" means 3 overs and 4 balls.
export function oversToBalls(overs) {
  const o = n(overs);
  const whole = Math.floor(o);
  const part = Math.round((o - whole) * 10);
  return whole * 6 + Math.min(part, 5);
}

export function computeHeroScore(data = {}) {
  const format = FORMATS.includes(data.format) ? data.format : 'ODI';
  const overs = oversToBalls(data.overs) / 6;
  const runsConceded = n(data.runsConceded);
  const wickets = n(data.wickets);
  const dotBalls = n(data.dotBalls);
  const catches = n(data.catches);
  const runOuts = n(data.runOuts);
  const partnershipRuns = n(data.partnershipRuns);
  const wasTopScorer = data.wasTopScorer === true;

  const par = FORMAT_PAR[format] || 6;
  let economy = 0, partnership = 0, fielding = 0, dots = 0;

  if (overs >= 2) {
    const econ = runsConceded / overs;
    economy = Math.min(30, Math.max(0, Math.round(((par - econ) / par) * 30 + (overs / 10) * 5)));
    if (wickets === 0 && econ < par) economy = Math.min(30, economy + 6);
  }
  if (!wasTopScorer && partnershipRuns > 0) {
    partnership = Math.min(25, Math.round(partnershipRuns / 4));
  }
  fielding = Math.min(25, catches * 8 + runOuts * 12);
  if (overs >= 1) {
    const balls = Math.max(1, Math.round(overs * 6));
    dots = Math.min(20, Math.round(Math.min(1, dotBalls / balls) * 20));
  }

  return {
    total: Math.min(100, economy + partnership + fielding + dots),
    breakdown: { economy, partnership, fielding, dots },
  };
}

export function computeSignals(data = {}) {
  const format = FORMATS.includes(data.format) ? data.format : 'ODI';
  const overs = oversToBalls(data.overs) / 6;
  const par = FORMAT_PAR[format] || 6;
  const s = [];
  if (overs >= 2 && n(data.runsConceded) / overs < par) s.push('economy');
  if (data.wasTopScorer !== true && n(data.partnershipRuns) > 15) s.push('partnership');
  if (n(data.catches) + n(data.runOuts) > 0) s.push('fielding');
  if (n(data.dotBalls) > 8) s.push('dots');
  return s;
}

// Kept for older imports.
export const getSignals = computeSignals;

export const SIGNAL_META = {
  economy:     { label: 'Tight economy',      cls: 'badge-economy',     short: 'Econ' },
  partnership: { label: 'Partnership anchor', cls: 'badge-partnership', short: 'Part' },
  fielding:    { label: 'Fielding impact',    cls: 'badge-fielding',    short: 'Field' },
  dots:        { label: 'Dot ball pressure',  cls: 'badge-dots',        short: 'Dots' },
};

// A rough role for the team sheet, from what the player did in this match.
export function roleOf(m = {}) {
  const bowled = oversToBalls(m.overs) >= 12;
  const batted = n(m.runs) >= 20 || n(m.partnershipRuns) >= 20;
  if (bowled && batted) return 'All-rounder';
  if (bowled) return 'Bowler';
  if (batted) return 'Batter';
  if (n(m.catches) + n(m.runOuts) > 0) return 'Fielder';
  return 'Utility';
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function economy(overs, runs) {
  const balls = oversToBalls(overs);
  if (!balls) return '—';
  return (n(runs) / (balls / 6)).toFixed(1);
}

export function dotPct(m = {}) {
  const balls = oversToBalls(m.overs);
  return balls ? Math.round((n(m.dotBalls) / balls) * 100) : 0;
}
