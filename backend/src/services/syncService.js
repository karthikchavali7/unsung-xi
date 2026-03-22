const Match = require('../models/Match');
const { getRecentMatches, getScorecard } = require('./cricapi');
const { extractUnsungHero, normaliseFormat } = require('./heroExtractor');

let syncTimer = null;
const SYNC_INTERVAL = 30 * 60 * 1000;

async function syncRecentMatches() {
  console.log('[sync] Starting CricAPI sync...');
  try {
    const recent = await getRecentMatches();
    console.log(`[sync] Found ${recent.length} completed matches`);
    let saved = 0;
    for (const match of recent.slice(0, 10)) {
      try {
        const exists = await Match.findOne({ cricapiId: match.id });
        if (exists) continue;
        const scorecard = await getScorecard(match.id);
        if (!scorecard) continue;
        const hero = extractUnsungHero(scorecard, match);
        if (!hero || hero.heroScore < 10) continue;
        const teams = (match.teams || []).join(' vs ') || match.name || 'Unknown';
        await Match.create({
          cricapiId: match.id,
          player: hero.name,
          format: normaliseFormat(match.matchType || ''),
          teams,
          result: match.status || '',
          runs: hero.runs || 0,
          ballsFaced: hero.ballsFaced || 0,
          partnershipRuns: hero.partnershipRuns || 0,
          wasTopScorer: hero.wasTopScorer || false,
          overs: hero.overs || 0,
          runsConceded: hero.runsConceded || 0,
          wickets: hero.wickets || 0,
          dotBalls: hero.dotBalls || 0,
          catches: hero.catches || 0,
          runOuts: hero.runOuts || 0,
          heroScore: hero.heroScore,
          heroBreakdown: hero.heroBreakdown,
          signals: hero.signals,
          why: `Auto-detected from live scorecard. Hero score: ${hero.heroScore}/100.`,
          submittedBy: 'cricapi-sync',
          votes: 0,
        });
        saved++;
        console.log(`[sync] Saved hero: ${hero.name} (${teams}) score=${hero.heroScore}`);
      } catch (e) {
        console.error(`[sync] Error on match ${match.id}:`, e.message);
      }
    }
    console.log(`[sync] Done. Saved ${saved} new heroes.`);
  } catch (err) {
    console.error('[sync] Sync failed:', err.message);
  }
}

function startSync() {
  syncRecentMatches();
  syncTimer = setInterval(syncRecentMatches, SYNC_INTERVAL);
  console.log(`[sync] Scheduled every ${SYNC_INTERVAL / 60000} mins`);
}

function stopSync() {
  if (syncTimer) clearInterval(syncTimer);
}

module.exports = { startSync, stopSync, syncRecentMatches };