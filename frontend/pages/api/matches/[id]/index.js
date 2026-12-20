import { route, isAdmin } from '../../../../lib/server/http';
import { getMatch, deleteMatch, HttpError } from '../../../../lib/server/store';

export default route({
  async GET(req, res) {
    const match = await getMatch(String(req.query.id));
    if (!match) throw new HttpError(404, 'Match not found');
    res.json(match);
  },
  async DELETE(req, res) {
    if (!isAdmin(req)) throw new HttpError(401, 'Unauthorized');
    await deleteMatch(String(req.query.id));
    res.json({ message: 'Deleted' });
  },
});
