import test from 'node:test';
import assert from 'node:assert/strict';
import {requireFootball} from '../src/server/football-access.mjs';
import {requireAdmin} from '../src/server/private-access.mjs';
import * as football from '../src/lib/football-auth.mjs';
import * as master from '../src/lib/master-auth.mjs';
process.env.FOOTBALL_SESSION_SECRET='test-only-independent-football-secret-123456789';
const res={setHeader(){}};
test('football and admin sessions are independent in both directions',()=>{
 const token=football.createSession();
 assert.equal(requireFootball({req:{cookies:{[football.cookieName]:token}},res}),null);
 for(const cookies of [{},{[football.cookieName]:'forged'},{[master.cookieName]:master.createSession()}])assert.equal(requireFootball({req:{cookies},res}).redirect.destination,'/football-login');
 assert.ok(requireAdmin({req:{cookies:{[football.cookieName]:token}},res},'/admin').redirect);
 assert.ok(requireAdmin({req:{cookies:{[master.cookieName]:token}},res},'/admin').redirect);
 assert.equal(football.correctPin('2016'),true);assert.equal(master.correctPin('2016'),false);
 assert.equal(football.correctPin('3217'),false);
});
test('football fails closed without a server signing secret',()=>{
 const secret=process.env.FOOTBALL_SESSION_SECRET;delete process.env.FOOTBALL_SESSION_SECRET;
 try{assert.equal(football.correctPin('2016'),false);assert.equal(football.validSession('forged'),false);assert.throws(()=>football.createSession());}finally{process.env.FOOTBALL_SESSION_SECRET=secret;}
});
