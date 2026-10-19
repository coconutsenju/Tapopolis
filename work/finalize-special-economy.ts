import fs from 'node:fs';
import assert from 'node:assert/strict';
import {CITY_BALANCE,COST_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill,type CityState} from '../src/city-core';
import {simulate} from './simulate-three-builds';

// Reuse only chapters whose configuration is unchanged. All later chapters
// start from their real predecessor, including permanent purchases.
const from=Number(process.argv.find(a=>a.startsWith('--from='))?.split('=')[1]??7);
assert.ok(Number.isInteger(from)&&from>=0&&from<10);
const path='verification/special-economy-2026-10-12.json';
const old=JSON.parse(fs.readFileSync(path,'utf8'));
assert.equal(old.complete,true);
assert.deepEqual(old.goals.slice(0,from),CITY_BALANCE.prestigeCurve.slice(0,from));
assert.deepEqual(old.prices.slice(0,from),COST_BALANCE.chapterPrices.slice(0,from));
assert.deepEqual(old.workCurve,{base:CITY_BALANCE.workBaseStep,acceleration:CITY_BALANCE.workAcceleration});
const reports=old.reports.filter((r:any)=>r.chapter<=from);
for(const mode of ['precision','area','automation'] as const)for(const patrol of ['avoid','mistake'] as const){
 const s:CityState=from===0?createCity():JSON.parse(fs.readFileSync(`verification/special-state-${mode}-${patrol}-${from}.json`,'utf8'));
 for(let chapter=from;chapter<10;chapter++){
  if(chapter>0)assert.ok(prestige(s));
  for(let i=0;chapter>0&&i<3;i++){
   const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];
   if(n)purchaseSkill(s,n.id,'max',true);
  }
  const r=simulate(mode,2,false,s,180*60000,false,{advice:true,patrol});
  const row={chapter:chapter+1,mode,patrol,minutes:r.wallMinutes,nodes:r.learned,ready:r.ready,tail:r.tailMinutes,gap:r.maxPurchaseGapMinutes,events:s.events?.cycles.reduce((a,b)=>a+b,0)};
  reports.push(row);console.log(JSON.stringify(row));
  fs.writeFileSync('verification/special-final-progress.json',JSON.stringify({complete:false,goals:CITY_BALANCE.prestigeCurve,prices:COST_BALANCE.chapterPrices,reports},null,2));
  fs.writeFileSync(`verification/special-state-${mode}-${patrol}-${chapter+1}.json`,JSON.stringify(s));
  assert.ok(r.ready);
 }
}
assert.equal(reports.length,60);
for(const mode of ['precision','area','automation'])for(const patrol of ['avoid','mistake']){
 let last=0;
 for(const r of reports.filter((r:any)=>r.mode===mode&&r.patrol===patrol).sort((a:any,b:any)=>a.chapter-b.chapter)){
  assert.ok(r.minutes>last,`${mode} ${patrol}: chapter ${r.chapter} shortened`);
  assert.ok(r.tail<=2);last=r.minutes;
 }
}
// Complete is published only after all acceptance conditions pass.
fs.writeFileSync(path,JSON.stringify({model:old.model,complete:true,goals:CITY_BALANCE.prestigeCurve,prices:COST_BALANCE.chapterPrices,workCurve:old.workCurve,reports:reports.sort((a:any,b:any)=>a.mode.localeCompare(b.mode)||a.patrol.localeCompare(b.patrol)||a.chapter-b.chapter)},null,2));
