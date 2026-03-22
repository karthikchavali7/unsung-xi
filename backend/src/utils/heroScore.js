const FORMAT_PAR = { Test: 3.0, ODI: 5.5, T20I: 8.5, IPL: 9.0 };

function computeHeroScore(data) {
  const {
    format = 'ODI',
    overs = 0,
    runsConceded = 0,
    wickets = 0,
    dotBalls = 0,
    catches = 0,
    runOuts = 0,
    partnershipRuns = 0,
    wasTopScorer = false,
  } = data;

  const par = FORMAT_PAR[format] || 6;
  let economy = 0, partnership = 0, fielding = 0, dots = 0;

  if (overs >= 2) {
    const econ = runsConceded / overs;
    const diff = par - econ;
    economy = Math.min(30, Math.max(0, Math.round((diff / par) * 30 + (overs / 10) * 5)));
    if (wickets === 0 && econ < par) economy = Math.min(30, economy + 6);
  }

  if (!wasTopScorer && partnershipRuns > 0) {
    partnership = Math.min(25, Math.round(partnershipRuns / 4));
  }

  fielding = Math.min(25, catches * 8 + runOuts * 12);

  if (overs >= 1) {
    const totalBalls = Math.round(overs * 6);
    const dotPct = dotBalls / totalBalls;
    dots = Math.min(20, Math.round(dotPct * 20));
  }

  const total = Math.min(100, economy + partnership + fielding + dots);

  return {
    total,
    breakdown: { economy, partnership, fielding, dots },
  };
}

function computeSignals(data) {
  const { format = 'ODI', overs = 0, runsConceded = 0, wickets = 0,
    dotBalls = 0, catches = 0, runOuts = 0, partnershipRuns = 0, wasTopScorer = false } = data;
  const par = FORMAT_PAR[format] || 6;
  const signals = [];
  if (overs >= 2 && runsConceded / overs < par) signals.push('economy');
  if (!wasTopScorer && partnershipRuns > 15) signals.push('partnership');
  if (catches + runOuts > 0) signals.push('fielding');
  if (dotBalls > 8) signals.push('dots');
  return signals;
}

module.exports = { computeHeroScore, computeSignals };
