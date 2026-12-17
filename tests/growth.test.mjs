import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { hashPassword, growthConfigured, correctGrowthPassword, createGrowthSession, validGrowthSession, growthMaxAge, growthCookie, growthAuthenticated, sameOrigin } from '../src/server/growth-auth.mjs';
import { createSession, cookieName } from '../src/lib/master-auth.mjs';
import { readGrowthRecord } from '../src/server/growth-record.mjs';
import { imperial, heightLabel, midpoint, ageAt, methodSeries, historySeries, boneAgeScenarios } from '../src/lib/growth.mjs';
import sessionHandler from '../pages/api/growth-session.js';
import recordHandler from '../pages/api/growth-record.js';

const password = randomBytes(24).toString('base64url');
const configure = () => {
  process.env.GROWTH_PASSWORD_HASH = hashPassword(password);
  process.env.GROWTH_SESSION_SECRET = randomBytes(48).toString('hex');
};
function response() {
  return { headers: {}, code: 200, setHeader(k, v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
}
const baseRequest = () => ({ method: 'POST', headers: { origin: 'https://example.test', host: 'example.test' }, socket: { remoteAddress: randomBytes(8).toString('hex') }, cookies: { [cookieName]: createSession() }, body: { password } });

test('Growth fails closed without independent private credentials', () => {
  delete process.env.GROWTH_PASSWORD_HASH; delete process.env.GROWTH_SESSION_SECRET;
  assert.equal(growthConfigured(), false);
  assert.equal(correctGrowthPassword(password), false);
  assert.equal(validGrowthSession('anything'), false);
  assert.throws(() => createGrowthSession());
});
test('independent password and session reject tampering, expiry, master tokens and rotation', () => {
  configure(); const now = Date.now(); const token = createGrowthSession(now);
  assert.equal(correctGrowthPassword(password), true);
  assert.equal(correctGrowthPassword('wrong'), false);
  assert.equal(correctGrowthPassword({ password }), false);
  assert.equal(validGrowthSession(token, now), true);
  assert.equal(validGrowthSession(token, now + growthMaxAge * 1000), false);
  assert.equal(validGrowthSession(token + '.extra', now), false);
  assert.equal(validGrowthSession(token.replace(/^\d/, '9'), now), false);
  assert.equal(validGrowthSession(createSession(now), now), false);
  process.env.GROWTH_SESSION_SECRET = randomBytes(48).toString('hex');
  assert.equal(validGrowthSession(token, now), false);
});
test('both sessions are required before any health record is parsed or returned', () => {
  configure(); process.env.GROWTH_RECORD_JSON = 'unparseable private content';
  for (const cookies of [{}, { [cookieName]: createSession() }, { [growthCookie]: createGrowthSession() }, { [cookieName]: 'forged', [growthCookie]: createGrowthSession() }]) {
    assert.equal(growthAuthenticated({ cookies }), false);
    assert.throws(() => readGrowthRecord({ cookies }), /Private access required/);
    const res = response(); recordHandler({ method: 'GET', cookies }, res);
    assert.equal(res.code, 401); assert.match(res.headers['Cache-Control'], /no-store/);
    assert.doesNotMatch(JSON.stringify(res.data), /unparseable/);
  }
  const fake = { version: 1, person: { name: 'Synthetic fixture' }, measurements: [], methods: [] };
  process.env.GROWTH_RECORD_JSON = JSON.stringify(fake);
  const cookies = { [cookieName]: createSession(), [growthCookie]: createGrowthSession() };
  assert.deepEqual(readGrowthRecord({ cookies }), fake);
  process.env.GROWTH_RECORD_JSON = JSON.stringify({encoding: 'gzip-base64', data: gzipSync(JSON.stringify(fake)).toString('base64')});
  assert.deepEqual(readGrowthRecord({ cookies }), fake);
  assert.throws(() => readGrowthRecord({ cookies: { [cookieName]: createSession() } }), /Private access required/);
  const res = response(); recordHandler({ method: 'GET', cookies }, res);
  assert.equal(res.code, 200); assert.deepEqual(res.data, fake);
  assert.match(res.headers['Content-Disposition'], /attachment/);
  assert.equal(res.headers.Vary, 'Cookie');
});
test('unlock rejects cross-origin, anonymous and wrong-password requests; valid login and logout use HttpOnly cookies', async () => {
  configure();
  for (const origin of ['', 'null', 'https://evil.test', 'invalid']) {
    const req = baseRequest(); req.headers.origin = origin;
    assert.equal(sameOrigin(req), false);
    const res = response(); await sessionHandler(req, res); assert.equal(res.code, 403);
  }
  const anonymous = baseRequest(); anonymous.cookies = {};
  const a = response(); await sessionHandler(anonymous, a); assert.equal(a.code, 401);
  const wrong = baseRequest(); wrong.body.password = 'wrong-password-long-enough';
  const b = response(); await sessionHandler(wrong, b); assert.equal(b.code, 401);
  assert.equal(b.headers['Set-Cookie'], undefined);
  const c = response(); await sessionHandler(baseRequest(), c); assert.equal(c.code, 200);
  assert.match(c.headers['Set-Cookie'], /HttpOnly; SameSite=Strict/);
  const logout = baseRequest(); logout.method = 'DELETE';
  const d = response(); await sessionHandler(logout, d); assert.match(d.headers['Set-Cookie'], /Max-Age=0/);
});
test('unlock throttles repeated failures', async () => {
  configure(); const req = baseRequest(); req.body.password = 'wrong-password-long-enough';
  for (let i = 0; i < 5; i++) { const res = response(); await sessionHandler(req, res); assert.equal(res.code, 401); }
  const res = response(); await sessionHandler(req, res); assert.equal(res.code, 429); assert.ok(res.headers['Retry-After']);
});
test('units and age arithmetic are stable; chart paths come from explicit record assumptions', () => {
  assert.equal(imperial(182.88), '6 ft 0 in');
  assert.equal(heightLabel(null), 'Not available');
  assert.equal(midpoint(180, 160), 176.5);
  assert.equal(midpoint(180, 160, 'female'), 163.5);
  assert.equal(ageAt('2010-02-01', '2020-02-01'), 10);
  assert.equal(ageAt('2010-02-01', '2009-02-01'), null);
  const record = { projection: { ages: [10, 11] }, methods: [{ id: 'example', value: 180, path: [140, 144] }, { id: 'unavailable', value: null }] };
  assert.deepEqual(methodSeries(record, ['example']), [{ age: 10, example: 140 }, { age: 11, example: 144 }]);
  assert.deepEqual(methodSeries(record, []), [{ age: 10 }, { age: 11 }]);
});

test('scenario comparisons interpolate percentages at a fixed future height without extrapolation', () => {
  const input = { height: 140, boneMonths: 120, chronologicalMonths: 100, advance: [0,2,6],
    table: {startMonths: 120, stepMonths: 3, average: [80,83,86], advanced:[78,81,84]} };
  const values = boneAgeScenarios(input, 4);
  assert.deepEqual(values.map(x => x.lead), [8,10,14]);
  assert.equal(values[0].average,180);
  assert.equal(values[1].average,14400/82);
  assert.equal(values[1].advanced,180);
  assert.equal(values[2].advanced,14400/84);
  assert.equal(boneAgeScenarios(input, 6)[0].average,182.5);
  assert.throws(() => boneAgeScenarios({...input,advance:[7]},4), RangeError);
});
test('measured growth history preserves observations and never invents missing heights', () => {
  const person = { birth: '2010-02-01', heightDate: '2020-02-01', latestHeight: 140 };
  const measurements = [
    { isoDate: '2019-02-01', height: 135, kind: 'Home measurement' },
    { plotAge: 8, height: 130, kind: 'Reconstructed estimate' },
    { plotAge: 7, height: null, kind: 'Reported assessment' },
    { isoDate: '2020-02-01', height: 140, kind: 'Clinic measurement' }
  ];
  assert.deepEqual(historySeries({ person, measurements }), [{ age: 8, estimated: 130 }, { age: 9, measured: 135 }, { age: 10, measured: 140 }]);
  assert.deepEqual(historySeries({ person, measurements: [] }), [{ age: 10, measured: 140 }]);
});
