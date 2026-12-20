import { route, str } from '../../lib/server/http';
import { pickXI } from '../../lib/server/store';

export default route({
  async GET(req, res) {
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json(await pickXI({ format: str(req.query.format) }));
  },
});
