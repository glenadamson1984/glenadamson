import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
const port=3194,origin=`http://127.0.0.1:${port}`;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{env:{...process.env,MASTER_PIN:'9876',FOOTBALL_PIN:'2016',FOOTBALL_SESSION_SECRET:randomBytes(32).toString('hex'),MASTER_SESSION_SECRET:randomBytes(32).toString('hex')},stdio:'ignore'});
try{
 let ready=false;for(let i=0;i<40;i++){try{const r=await fetch(origin+'/api/master-session');if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,300));}assert.ok(ready,'production server starts');
 for(const route of ['/','/portfolio','/pixel-me']){const r=await fetch(origin+route);assert.equal(r.status,200);const html=await r.text();if(route!=='/pixel-me')assert.ok(html.includes('href="/football"'),`${route} shows the Football link`);assert.ok(!html.includes('sh-2017-06-19T07:46:01'),'private run is absent');}
 for(const route of ['/football','/admin','/coaching-journal']){const r=await fetch(origin+route,{redirect:'manual'});assert.equal(r.status,307);assert.equal(r.headers.get('location'),route==='/football'?'/football-login':'/login?next='+encodeURIComponent(route));assert.match(r.headers.get('cache-control'),/no-store/);}
 const login=await fetch(origin+'/api/master-session',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({pin:'9876'})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 const fl=await fetch(origin+'/api/football-session',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({pin:'2016'})});assert.equal(fl.status,200);const fc=fl.headers.get('set-cookie').split(';')[0];
 const denied=await fetch(origin+'/admin',{headers:{Cookie:fc},redirect:'manual'});assert.equal(denied.status,307);
 const football=await fetch(origin+'/football',{headers:{Cookie:fc}});assert.equal(football.status,200);assert.match(await football.text(),/Tandragee/);
 const masterAdmin=await fetch(origin+'/admin',{headers:{Cookie:cookie}});assert.equal(masterAdmin.status,200);
 const archiveDenied=await fetch(origin+'/api/coaching-certificate?id=grassroots-coaching-2026',{headers:{Cookie:fc}});assert.equal(archiveDenied.status,401);
 const journal=await fetch(origin+'/coaching-journal',{headers:{Cookie:cookie}});assert.equal(journal.status,200);
 if(process.env.BLOB_READ_WRITE_TOKEN){const text=await journal.text();assert.match(text,/Grassroots Introduction to Coaching Award/);for(const id of ['grassroots-coaching-2026','safeguarding-refresher-2026','safeguarding-awareness-2026']){const pdf=await fetch(origin+'/api/coaching-certificate?id='+id,{headers:{Cookie:cookie}});assert.equal(pdf.status,200);assert.equal(pdf.headers.get('content-type'),'application/pdf');assert.ok((await pdf.arrayBuffer()).byteLength>100000);}}
 const running=await fetch(origin+'/running-dashboard',{redirect:'manual'});assert.equal(running.status,307);assert.equal(running.headers.get('location'),'https://www.runningprep.co.uk/dashboard');
 console.log('PASS: Football navigation is public, scores require Football PIN, and Football access cannot unlock admin.');
}finally{child.kill();}
