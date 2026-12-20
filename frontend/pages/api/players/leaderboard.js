import { route } from '../../../lib/server/http';
import { leaderboard } from '../../../lib/server/store';

export default route({
  async GET(req, res) {
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json(await leaderboard());
  },
});
