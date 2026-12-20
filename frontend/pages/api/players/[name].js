import { route } from '../../../lib/server/http';
import { player, HttpError } from '../../../lib/server/store';

export default route({
  async GET(req, res) {
    const data = await player(String(req.query.name || ''));
    if (!data) throw new HttpError(404, 'Player not found');
    res.json(data);
  },
});
