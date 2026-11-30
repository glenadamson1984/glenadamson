import { correctGrowthPassword, createGrowthSession, growthConfigured, masterAuthenticated, privateHeaders, sameOrigin, sessionCookie } from '../../src/server/growth-auth.mjs';

const attempts = new Map();
const windowMs = 15 * 60 * 1000;
export default async function handler(req, res) {
  privateHeaders(res);
  if (!['POST', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Request not allowed.' });
  if (!masterAuthenticated(req)) return res.status(401).json({ error: 'Please sign in to the admin area first.' });
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', sessionCookie('', 0));
    return res.status(200).json({ ok: true });
  }
  if (!growthConfigured()) return res.status(503).json({ error: 'Private Growth access has not been configured.' });
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  const key = String(req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown');
  const entry = attempts.get(key) || { count: 0, until: now + windowMs };
  if (entry.count >= 5 || (!attempts.has(key) && attempts.size >= 5000)) {
    res.setHeader('Retry-After', String(Math.max(1, Math.ceil((entry.until - now) / 1000))));
    return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
  }
  entry.count += 1;
  attempts.set(key, entry);
  if (!correctGrowthPassword(req.body?.password)) return res.status(401).json({ error: 'Password not recognised.' });
  attempts.delete(key);
  res.setHeader('Set-Cookie', sessionCookie(createGrowthSession()));
  return res.status(200).json({ ok: true });
}
export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };
