const FORMAT_PAR = { Test: 3.0, ODI: 5.5, T20I: 8.5, IPL: 9.0 };

export function computeHeroScore(data) {
  const {
    format = 'ODI', overs = 0, runsConceded = 0, wickets = 0,
    dotBalls = 0, catches = 0, runOuts = 0,
    partnershipRuns = 0, wasTopScorer = false,
  } = data;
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
    dots = Math.min(20, Math.round((dotBalls / Math.round(overs * 6)) * 20));
  }
  return {
    total: Math.min(100, economy + partnership + fielding + dots),
    breakdown: { economy, partnership, fielding, dots },
  };
}

export function getSignals(data) {
  const { format = 'ODI', overs = 0, runsConceded = 0, dotBalls = 0,
    catches = 0, runOuts = 0, partnershipRuns = 0, wasTopScorer = false } = data;
  const par = FORMAT_PAR[format] || 6;
  const s = [];
  if (overs >= 2 && runsConceded / overs < par) s.push('economy');
  if (!wasTopScorer && partnershipRuns > 15) s.push('partnership');
  if (catches + runOuts > 0) s.push('fielding');
  if (dotBalls > 8) s.push('dots');
  return s;
}

export const SIGNAL_META = {
  economy:     { label: 'Tight economy',       cls: 'badge-economy' },
  partnership: { label: 'Partnership anchor',  cls: 'badge-partnership' },
  fielding:    { label: 'Fielding impact',      cls: 'badge-fielding' },
  dots:        { label: 'Dot ball pressure',   cls: 'badge-dots' },
};

export function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function economy(overs, runs) {
  if (!overs || overs < 0.1) return '—';
  return (runs / overs).toFixed(1);
}
