import { route, str, clampInt, clientIp, pickSubmission } from '../../../lib/server/http';
import { listMatches, createMatch, rateLimit, HttpError } from '../../../lib/server/store';

export default route({
  async GET(req, res) {
    const result = await listMatches({
      format: str(req.query.format),
      signal: str(req.query.signal),
      q: str(req.query.q).slice(0, 80),
      sort: str(req.query.sort) || 'votes',
      page: clampInt(req.query.page, 1, 1000, 1),
      limit: clampInt(req.query.limit, 1, 50, 12),
    });
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    res.json(result);
  },
  async POST(req, res) {
    const { data, errors } = pickSubmission(req.body || {});
    if (errors.length) throw new HttpError(400, errors.join(' '));
    if (str(req.body?.website)) throw new HttpError(400, 'Submission rejected.'); // honeypot
    if (!(await rateLimit(`submit:${clientIp(req)}`, 10))) {
      throw new HttpError(429, 'You’ve submitted a lot in the last hour. Please try again later.');
    }
    res.status(201).json(await createMatch(data));
  },
});
