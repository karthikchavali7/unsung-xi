import { connect } from './db';
import { Match } from './models';
import { getRecentMatches, getScorecard } from './cricapi';
import { extractUnsungHero, normaliseFormat } from './heroExtractor';

const MAX_SCORECARDS = 5; // keeps each run well inside CricAPI's free daily quota

export async function syncRecentMatches() {
  await connect();
  const recent = await getRecentMatches();
  const report = { completed: recent.length, checked: 0, saved: [], skipped: 0 };

  for (const m of recent) {
    if (report.checked >= MAX_SCORECARDS) break;
    if (!m.id || await Match.exists({ cricapiId: m.id })) { report.skipped++; continue; }
    report.checked++;
    try {
      const card = await getScorecard(m.id);
      const hero = card && extractUnsungHero(card, m);
      if (!hero || hero.heroScore < 10) continue;
      const teams = (m.teams || []).join(' vs ') || m.name || 'Unknown';
      await Match.create({
        cricapiId: m.id,
        player: hero.name,
        format: normaliseFormat(m.matchType, m.name),
        teams,
        result: m.status || '',
        matchDate: m.dateTimeGMT ? new Date(`${m.dateTimeGMT}Z`) : undefined,
        runs: hero.runs, ballsFaced: hero.ballsFaced, partnershipRuns: 0, wasTopScorer: false,
        overs: hero.overs, runsConceded: hero.runsConceded, wickets: hero.wickets, dotBalls: hero.dotBalls,
        catches: hero.catches, runOuts: hero.runOuts,
        heroScore: hero.heroScore, heroBreakdown: hero.heroBreakdown, signals: hero.signals,
        why: 'Picked automatically from the scorecard: the best hero score among players who weren’t their side’s top scorer.',
        submittedBy: 'cricapi-sync',
        votes: 0,
      });
      report.saved.push(`${hero.name} (${teams})`);
    } catch (e) {
      if (e.code !== 11000) console.error(`[sync] ${m.id}:`, e.message);
    }
  }
  return report;
}
