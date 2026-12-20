import { route } from '../../lib/server/http';
import { getCurrentMatches, hasCricApi } from '../../lib/server/cricapi';

export default route({
  async GET(req, res) {
    if (!hasCricApi()) return res.json({ matches: [], available: false });
    try {
      const matches = (await getCurrentMatches()).map(m => ({
        id: m.id, name: m.name, status: m.status, teams: m.teams || [], score: m.score || [],
        matchType: m.matchType, dateTimeGMT: m.dateTimeGMT, matchStarted: m.matchStarted, matchEnded: m.matchEnded,
      }));
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      res.json({ matches, available: true, fetchedAt: new Date().toISOString() });
    } catch (e) {
      console.error('[live]', e.message);
      res.status(502).json({ error: 'Live scores are unavailable right now.', available: true });
    }
  },
});
