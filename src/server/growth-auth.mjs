import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { validSession as validMaster, cookieName as masterCookie } from '../lib/master-auth.mjs';

export const growthCookie = 'growth_session';
export const growthMaxAge = 30 * 60;
const secret = () => process.env.GROWTH_SESSION_SECRET || '';
export const growthConfigured = () => secret().length >= 32 && /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(process.env.GROWTH_PASSWORD_HASH || '');
export const masterAuthenticated = req => validMaster(req.cookies?.[masterCookie]);

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function correctGrowthPassword(password) {
  if (!growthConfigured() || typeof password !== 'string' || password.length < 12 || password.length > 256) return false;
  const [, salt, hash] = process.env.GROWTH_PASSWORD_HASH.split(':');
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
}
function sign(value) {
  return createHmac('sha256', secret()).update(`growth:v1:${process.env.GROWTH_PASSWORD_HASH}:${value}`).digest('hex');
}
export function createGrowthSession(now = Date.now()) {
  if (!growthConfigured()) throw new Error('Growth access is not configured.');
  const value = `${now + growthMaxAge * 1000}.${randomBytes(16).toString('hex')}`;
  return `${value}.${sign(value)}`;
}
export function validGrowthSession(token, now = Date.now()) {
  if (!growthConfigured() || typeof token !== 'string') return false;
  const [expires, nonce, signature, extra] = token.split('.');
  if (extra || !/^\d{13}$/.test(expires) || !/^[a-f0-9]{32}$/.test(nonce || '') || !/^[a-f0-9]{64}$/.test(signature || '')) return false;
  if (Number(expires) <= now || Number(expires) > now + growthMaxAge * 1000) return false;
  return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(sign(`${expires}.${nonce}`), 'hex'));
}
export function privateHeaders(res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Vary', 'Cookie');
}
export function sameOrigin(req) {
  try {
    const origin = new URL(req.headers.origin);
    return ['http:', 'https:'].includes(origin.protocol) && origin.host === req.headers.host;
  } catch { return false; }
}
export function growthAuthenticated(req) {
  return masterAuthenticated(req) && validGrowthSession(req.cookies?.[growthCookie]);
}
export function sessionCookie(token, maxAge = growthMaxAge) {
  return `${growthCookie}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
