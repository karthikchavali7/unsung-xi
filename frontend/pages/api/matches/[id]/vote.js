import { route, clientIp } from '../../../../lib/server/http';
import { vote, rateLimit, HttpError } from '../../../../lib/server/store';

async function handle(req, res) {
  const direction = req.body?.direction;
  if (direction !== 'up' && direction !== 'down') {
    throw new HttpError(400, "direction must be 'up' or 'down'");
  }
  const ip = clientIp(req);
  if (!(await rateLimit(`vote:${ip}`, 60))) throw new HttpError(429, 'Too many votes. Please try again later.');
  res.json(await vote(String(req.query.id), direction, ip));
}

export default route({ POST: handle, PATCH: handle });
