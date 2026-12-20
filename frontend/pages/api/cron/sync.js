import crypto from 'crypto';
import { route, isAdmin } from '../../../lib/server/http';
import { hasDatabase } from '../../../lib/server/db';
import { hasCricApi } from '../../../lib/server/cricapi';
import { syncRecentMatches } from '../../../lib/server/sync';
import { HttpError } from '../../../lib/server/store';

export const config = { maxDuration: 60 };

// Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>".
function fromCron(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const a = crypto.createHash('sha256').update(String(req.headers.authorization || '')).digest();
  const b = crypto.createHash('sha256').update(`Bearer ${secret}`).digest();
  return crypto.timingSafeEqual(a, b);
}

export default route({
  async GET(req, res) {
    if (!fromCron(req) && !isAdmin(req)) throw new HttpError(401, 'Unauthorized');
    if (!hasDatabase() || !hasCricApi()) {
      return res.json({ skipped: true, reason: 'MONGODB_URI and CRICAPI_KEY are both needed to sync.' });
    }
    res.json(await syncRecentMatches());
  },
});
