import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LEAGUES,leagueData,leagueTeams,standings,scoreCoverage,blockMoves,withResultAssumptions} from '../src/lib/football.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../src/data/football.json',import.meta.url)));
test('all four leagues reconcile scored results and retain missing scores separately',()=>{
 const expected={red:[[24,23,1,0],[20,19,1,0]],blue:[[18,18,0,4],[18,17,1,0]],green:[[21,16,5,0],[26,25,1,0]],yellow:[[23,23,0,0],[19,17,2,1]]};
 for(const l of LEAGUES)for(const b of [1,2]){
  const d=leagueData(data,l.id),coverage=scoreCoverage(d,b),rows=standings(d.blocks[b],leagueTeams(d,b));
  assert.deepEqual(Object.values(coverage),expected[l.id][b-1]);
  assert.equal(rows.reduce((sum,q)=>sum+q.p,0),coverage.scored*2);
  assert.equal(rows.reduce((sum,q)=>sum+q.gf,0),rows.reduce((sum,q)=>sum+q.ga,0));
  assert.equal(rows.reduce((sum,q)=>sum+q.gd,0),0);
  for(const q of rows){assert.equal(q.p,q.w+q.d+q.l);assert.equal(q.pts,3*q.w+q.d);}
  assert.ok(d.blocks[b].every(m=>(b===1?m.week>=1&&m.week<=7:m.week>=9&&m.week<=15)));
  const keys=d.blocks[b].map(m=>`${m.week}|${m.home}|${m.away}`);assert.equal(new Set(keys).size,keys.length);
 }
});
test('Red and Blue leaders match the independently checked source scores',()=>{
 assert.deepEqual(standings(data.leagues.red.blocks[1])[0],{team:'Dromore Amateurs',p:7,w:5,d:1,l:1,gf:37,ga:9,gd:28,pts:16});
 assert.deepEqual(standings(data.leagues.red.blocks[2])[0],{team:'Armagh City 2017',p:6,w:5,d:1,l:0,gf:30,ga:13,gd:17,pts:16});
 assert.equal(standings(data.leagues.blue.blocks[1])[0].team,'Annagh Youth Lions');
 assert.equal(standings(data.leagues.blue.blocks[2])[0].team,'Ridgeway Mill Youth');
 const unranked=standings(data.leagues.blue.blocks[1],leagueTeams(data.leagues.blue,1)).at(-1);
 assert.equal(unranked.team,'Rathfriland Swifts');assert.equal(unranked.p,0);
});
test('group changes use fixture membership and do not confuse age or similarly named teams',()=>{
 const blue=blockMoves(data,'blue');
 assert.deepEqual(blue.filter(m=>m.direction==='Joined').map(m=>[m.team,m.league,m.stats.pts]),[['Lurgan Celtic Green','Red',0],['Ridgeway Mill Youth','Red',3]]);
 assert.equal(blue.find(m=>m.team==='Dromore Amateurs Swifts').league,'Green');
 assert.equal(blue.find(m=>m.team==='Rathfriland Swifts').league,'Not listed');
 assert.equal(blockMoves(data,'red').find(m=>m.team==='Armagh City 2017').stats,null);
 assert.equal(blockMoves(data,'green').find(m=>m.team==='Bourneview Mill Minis').league,'Blue');
 assert.ok(!blue.some(m=>m.team==='Ridgeway Mill Youth Blues'));
 assert.equal(blockMoves(data,'yellow').find(m=>m.team==='Hanover Youth Colts').league,'Green');
});

test('weeks 12 and 13 update Tandragee and keep blank or cancelled results unplayed',()=>{
 assert.deepEqual(data.coverageWeeks[2],[9,10,11,12,13,14,15]);
 assert.deepEqual(standings(data.blocks[2].filter(m=>m.week<=13)).find(q=>q.team==='Tandragee Rovers'),{team:'Tandragee Rovers',p:4,w:2,d:0,l:2,gf:14,ga:12,gd:2,pts:6});
 assert.deepEqual(standings(data.hurricanes.blocks[2].filter(m=>m.week<=13)).find(q=>q.team==='Tandragee Rovers Youth'),{team:'Tandragee Rovers Youth',p:5,w:0,d:1,l:4,gf:12,ga:24,gd:-12,pts:1});
 assert.equal(data.blocks[2].find(m=>m.week===11&&m.home==='Hanover Youth Colts').hg,3);
 assert.equal(data.blocks[2].find(m=>m.week===12&&m.home==='Bourneview Mill Minis').hg,null);
 assert.equal(data.hurricanes.cancelled[2].find(m=>m.week===12).home,'Rathfriland Colts');
 assert.equal(data.blocks[2].some(m=>m.week===12&&(m.home==='Tandragee Rovers'||m.away==='Tandragee Rovers')),false);
});

test('December scores, late entries and rivalry progression reconcile',()=>{
 const rows=standings(data.blocks[2]),us=rows.find(q=>q.team==='Tandragee Rovers'),rival=rows.find(q=>q.team==='Bourneview Mill Minis');
 assert.deepEqual(us,{team:'Tandragee Rovers',p:5,w:2,d:0,l:3,gf:15,ga:17,gd:-2,pts:6});
 assert.deepEqual(rival,{team:'Bourneview Mill Minis',p:4,w:1,d:0,l:3,gf:10,ga:17,gd:-7,pts:3});
 assert.equal(rows.indexOf(us)+1,7);assert.equal(rows.indexOf(rival)+1,10);
 assert.equal(data.rivalryComparison.teams.find(q=>q.team===us.team).position,4);
 const late=data.leagues.blue.blocks[2].find(m=>m.week===12&&m.home==='Lurgan Celtic Green');assert.equal(late.hg,3);assert.equal(late.ag,4);
 assert.equal(data.blocks[2].find(m=>m.week===12&&m.home==='Ridgeway Mill Youth Blues').ag,3);
 for(const l of LEAGUES)assert.equal(leagueData(data,l.id).blocks[2].some(m=>m.week===14),false);
 assert.equal(data.weekDates[15],'2026-12-12');
});

test('owner estimate is labelled, keeps source blanks and yields to any entered score',()=>{
 const view=withResultAssumptions(data),raw=data.blocks[2].find(m=>m.week===12&&m.home==='Bourneview Mill Minis'),estimated=view.blocks[2].find(m=>m.week===12&&m.home===raw.home);
 assert.equal(raw.hg,null);assert.equal(raw.ag,null);assert.equal(estimated.assumed,true);assert.equal(estimated.hg,0);assert.equal(estimated.ag,3);
 assert.deepEqual(scoreCoverage(view,2),{listed:26,scored:25,missing:1,cancelled:0});
 const rival=standings(view.blocks[2]).find(q=>q.team===raw.home);assert.deepEqual(rival,{team:'Bourneview Mill Minis',p:5,w:1,d:0,l:4,gf:10,ga:20,gd:-10,pts:3});
 const recorded=structuredClone(data),m=recorded.blocks[2].find(m=>m.week===12&&m.home===raw.home);m.hg=1;m.ag=4;
 const actual=withResultAssumptions(recorded).blocks[2].find(m=>m.week===12&&m.home===raw.home);assert.equal(actual.hg,1);assert.equal(actual.ag,4);assert.equal(actual.assumed,undefined);
 m.hg=0;m.ag=0;assert.equal(withResultAssumptions(recorded).blocks[2].find(m=>m.week===12&&m.home===raw.home).assumed,undefined);
});
