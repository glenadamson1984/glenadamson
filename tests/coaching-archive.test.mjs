import test from 'node:test';import assert from 'node:assert/strict';
import {createCertificateHandler} from '../src/server/coaching-archive.mjs';
import {createSession,cookieName} from '../src/lib/master-auth.mjs';
import {createSession as footballSession,cookieName as footballCookie} from '../src/lib/football-auth.mjs';
process.env.FOOTBALL_SESSION_SECRET='coaching-tests-football-secret-123456789012345';
const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;},send(v){this.body=v;return this;}});
test('certificate archive rejects anonymous and shared football access before reading storage',async()=>{
 let reads=0;const handler=createCertificateHandler(async()=>{reads++;throw Error('Must not read');});
 for(const cookies of [{},{[footballCookie]:footballSession()},{[cookieName]:footballSession()}]){
  const res=response();await handler({cookies,method:'GET',query:{id:'grassroots-coaching-2026'}},res);assert.equal(res.statusCode,401);assert.match(res.headers['Cache-Control'],/no-store/);
 }assert.equal(reads,0);
});
test('only whitelisted certificates can be viewed or downloaded by admin',async()=>{
 let reads=0;const pdf=Buffer.from('%PDF-1.4 test fixture');const handler=createCertificateHandler(async path=>{reads++;assert.equal(path,'coaching/certificates/grassroots-coaching-2026.pdf');return {statusCode:200,stream:new Blob([pdf]).stream()};});
 const cookies={[cookieName]:createSession()};
 for(const download of [undefined,'1']){const res=response();await handler({cookies,method:'GET',query:{id:'grassroots-coaching-2026',download}},res);assert.equal(res.statusCode,200);assert.deepEqual(res.body,pdf);assert.equal(res.headers['Content-Type'],'application/pdf');assert.match(res.headers['Content-Disposition'],download?/^attachment/:/^inline/);}
 const res=response();await handler({cookies,method:'GET',query:{id:'../../private'}},res);assert.equal(res.statusCode,404);assert.equal(reads,2);
});
