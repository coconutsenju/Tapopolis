import fs from 'node:fs';import assert from 'node:assert/strict';
import {CITY_BALANCE,COST_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill,decimal,validCity,prestigeGain,SKILLS,chapterUnlocked} from '../src/city-core';
import {simulate} from './simulate-three-builds';
const modes=['precision','area','automation'] as const;
let states=modes.map(()=>createCity());const previous=[0,0,0],prefix=CITY_BALANCE.prestigeCurve.slice(0,6),curve:string[]=[],reports:any[]=[];
function budget(chapter:number){const s=createCity();s.prestige.count=chapter;let total=decimal(0);for(const n of SKILLS.filter(n=>chapterUnlocked(s,n)))for(let rank=0;rank<n.max;rank++){s.skills[n.id]=rank;total=total.plus(skillCost(s,n.id));}return total;}
function reset(i:number){assert.ok(prestige(states[i]));for(let attempt=0;attempt<3;attempt++){const n=PERKS.filter(n=>canBuySkill(states[i],n.id,true)).sort((a,b)=>skillCost(states[i],a.id,true).cmp(skillCost(states[i],b.id,true)))[0];if(!n)break;purchaseSkill(states[i],n.id,'max',true);}}
CITY_BALANCE.prestigeCurve.splice(0);
for(let chapter=0;chapter<10;chapter++){
 let selected:ReturnType<typeof simulate>[]|undefined;
 for(let attempt=0;attempt<10;attempt++){
  if(chapter&&COST_BALANCE.chapterPrices[chapter]<COST_BALANCE.chapterPrices[chapter-1]*1.35)COST_BALANCE.chapterPrices[chapter]=Number((COST_BALANCE.chapterPrices[chapter-1]*1.35).toFixed(8));
  let target=prefix[chapter];
  if(!target){const earnings=modes.map((mode,i)=>simulate(mode,2,true,structuredClone(states[i]),(previous[i]+3)*60000).earned),raw=decimal(earnings.reduce((a,b)=>decimal(a).gte(b)?a:b)).plus(1),ceiling=budget(chapter).mul(.5);target=(raw.lte(ceiling)?raw:ceiling).floor().toString();}
  CITY_BALANCE.prestigeCurve[chapter]=target;
  const trials=modes.map((mode,i)=>simulate(mode,2,false,structuredClone(states[i]),180*60000));
  if(trials.every((r,i)=>r.ready&&(!chapter||r.wallMinutes>=previous[i]+2)&&r.tailMinutes<=2)){selected=trials;curve.push(target);break;}
  assert.ok(!prefix[chapter],'previously verified early curve regressed');
  COST_BALANCE.chapterPrices[chapter]=Number((COST_BALANCE.chapterPrices[chapter]*1.08).toFixed(8));
  console.log(JSON.stringify({chapter:chapter+1,attempt:attempt+1,retunePrice:COST_BALANCE.chapterPrices[chapter],minutes:trials.map(r=>r.wallMinutes)}));
 }
 assert.ok(selected,'cannot balance chapter '+chapter);
 states=selected.map(r=>r.state);
 const rows=selected.map((r,i)=>{assert.ok(validCity(r.state));previous[i]=r.wallMinutes;return {mode:modes[i],chapter:chapter+1,wallMinutes:r.wallMinutes,earned:r.earned,nodes:r.learned,peak:r.peak,reward:prestigeGain(r.state),spent:r.spent,tailMinutes:r.tailMinutes,maxPurchaseGapMinutes:r.maxPurchaseGapMinutes};});
 reports.push(...rows);console.log(JSON.stringify({chapter:chapter+1,target:curve[chapter],prices:COST_BALANCE.chapterPrices[chapter],minutes:rows.map(r=>Number(r.wallMinutes.toFixed(2)))}));
 fs.writeFileSync('verification/balanced-prestige-curve.json',JSON.stringify({model:'2 clicks/sec, up to 3 max purchases, 6 seconds of menus, adaptive map selection, 3 permanent purchases after reset; tune price and goal together, goal never exceeds half the full-rank tree budget',minimumIncreaseMinutes:2,curve,chapterPrices:COST_BALANCE.chapterPrices,reports},null,2));
 modes.forEach((_,i)=>reset(i));
 fs.writeFileSync('verification/balanced-calibration-checkpoint.json',JSON.stringify({chapter:chapter+1,states,previous,curve,reports,chapterPrices:COST_BALANCE.chapterPrices}));
}
