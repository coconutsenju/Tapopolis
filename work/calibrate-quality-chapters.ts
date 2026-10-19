import fs from 'node:fs';import assert from 'node:assert/strict';
import {CITY_BALANCE,COST_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill,decimal,prestigeGain,SKILLS,chapterUnlocked} from '../src/city-core';
import {simulate} from './simulate-three-builds';
const scenarios=[false,true].flatMap(advice=>(['precision','area','automation'] as const).map(mode=>({mode,advice})));
let states=scenarios.map(()=>createCity());const previous=scenarios.map(()=>0),original=[...CITY_BALANCE.prestigeCurve],reports:unknown[]=[];
function budget(chapter:number){const s=createCity();s.prestige.count=chapter;let total=decimal(0);for(const n of SKILLS.filter(n=>chapterUnlocked(s,n)))for(let rank=0;rank<n.max;rank++){s.skills[n.id]=rank;total=total.plus(skillCost(s,n.id));}return total;}
const checkpoint=process.argv.includes('--resume')?JSON.parse(fs.readFileSync('verification/quality-calibration-checkpoint.json','utf8')):null;
if(checkpoint){states=checkpoint.states;previous.splice(0,previous.length,...checkpoint.previous);CITY_BALANCE.prestigeCurve.splice(0,CITY_BALANCE.prestigeCurve.length,...checkpoint.curve);COST_BALANCE.chapterPrices.splice(0,COST_BALANCE.chapterPrices.length,...checkpoint.prices);reports.push(...checkpoint.reports);for(const s of states){prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}}}
for(let chapter=checkpoint?checkpoint.chapter+1:0;chapter<10;chapter++){
 const increase=chapter<4?2:1;
 let selected:ReturnType<typeof simulate>[]|undefined;
 CITY_BALANCE.prestigeCurve[chapter]=original[chapter];
 for(let attempt=0;attempt<12;attempt++){
  const trials=scenarios.map((q,i)=>simulate(q.mode,2,false,structuredClone(states[i]),180*60000,false,{advice:q.advice}));
  console.log(JSON.stringify({chapter:chapter+1,attempt:attempt+1,goal:CITY_BALANCE.prestigeCurve[chapter],price:COST_BALANCE.chapterPrices[chapter],minutes:trials.map(r=>+r.wallMinutes.toFixed(2))}));
  fs.writeFileSync('verification/quality-calibration-latest-trial.json',JSON.stringify(trials.map((r,i)=>({...scenarios[i],minutes:r.wallMinutes,tail:r.tailMinutes,ready:r.ready})),null,2));
  const failing=trials.map((r,i)=>({r,i})).filter(({r,i})=>!r.ready||(chapter>0&&r.wallMinutes<previous[i]+increase)||r.tailMinutes>2);
  if(!failing.length){selected=trials;break;}
  assert.ok(chapter>1,'first two chapters regressed');
  const earnings=failing.map(({i})=>simulate(scenarios[i].mode,2,true,structuredClone(states[i]),(previous[i]+increase+.25)*60000,false,{advice:scenarios[i].advice}).earned);
  const earned=decimal(earnings.reduce((a,b)=>decimal(a).gte(b)?a:b)).plus(1);
  if(earned.gt(budget(chapter).mul(.58))||failing.some(({r})=>r.tailMinutes>2)){
   COST_BALANCE.chapterPrices[chapter]*=1.08;
  }else if(earned.gt(CITY_BALANCE.prestigeCurve[chapter]))CITY_BALANCE.prestigeCurve[chapter]=earned.floor().toString();
  else COST_BALANCE.chapterPrices[chapter]*=1.04;
 }
 assert.ok(selected,'cannot tune chapter '+chapter);
 states=selected.map(r=>r.state);
 const rows=selected.map((r,i)=>{previous[i]=r.wallMinutes;return {...scenarios[i],chapter:chapter+1,minutes:r.wallMinutes,nodes:r.learned,ranks:r.ranks,reward:prestigeGain(r.state),gap:r.maxPurchaseGapMinutes,tail:r.tailMinutes};});reports.push(...rows);
 fs.writeFileSync('verification/quality-prestige-calibration.json',JSON.stringify({model:'Six strategies: old cost priorities and current visible recommendations; 2 accurate clicks/s; 3 max-rank purchases and 6s menu per shift; 3 permanent purchases per reset. Goals below 58% of the full-rank tree budget; each strategy grows by at least one minute (two in opening chapters). No real time gates.',curve:CITY_BALANCE.prestigeCurve,prices:COST_BALANCE.chapterPrices,reports},null,2));
 fs.writeFileSync('verification/quality-calibration-checkpoint.json',JSON.stringify({chapter,states,previous,curve:CITY_BALANCE.prestigeCurve,prices:COST_BALANCE.chapterPrices,reports}));
 for(const s of states){assert.ok(prestige(s));for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}}
}
