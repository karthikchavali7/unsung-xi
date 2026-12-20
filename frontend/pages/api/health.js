import { route } from '../../lib/server/http';
import { mode } from '../../lib/server/store';
import { hasCricApi } from '../../lib/server/cricapi';

export default route({
  async GET(req, res) {
    res.json({ status: 'ok', mode: mode(), liveScores: hasCricApi(), time: new Date().toISOString() });
  },
});
