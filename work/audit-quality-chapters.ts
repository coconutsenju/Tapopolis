import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill,prestigeGain,SKILLS,chapterUnlocked} from '../src/city-core';
import {simulate} from './simulate-three-builds';
const reports=[];
for(const mode of ['precision','area','automation'] as const){
 const s=createCity();let previous=0;
 for(let chapter=0;chapter<10;chapter++){
  const {state,purchases,...r}=simulate(mode,2,false,s,180*60000,false,{advice:true,audit:'all'});
  assert.ok(r.ready,`${mode} chapter ${chapter+1} unreachable`);
  assert.ok(chapter===0||r.wallMinutes>previous,`${mode} chapter ${chapter+1} became shorter`);
  assert.ok(r.tailMinutes<=2,'empty end grind');
  const available=SKILLS.filter(n=>chapterUnlocked(s,n));
  const burstNodes=Math.max(...r.bursts.map(b=>b.newNodes));
  assert.ok(burstNodes<available.length*.25,'single-shift quarter-tree burst');
  const report={chapter:chapter+1,mode,minutes:r.wallMinutes,nodes:r.learned,ranks:r.ranks,reward:prestigeGain(s),maxPurchaseGap:r.maxPurchaseGapMinutes,tail:r.tailMinutes,burstNodes,medals:s.passport?.earned.length??0};
  reports.push(report);console.log(JSON.stringify(report));previous=r.wallMinutes;
  assert.ok(prestige(s));
  for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
 }
}
fs.writeFileSync('verification/quality-chapters.json',JSON.stringify({model:'Real game rules; visible recommendations, 2 accurate clicks/s, up to 3 bulk purchases and 6s menu per shift. Human test still required.',reports},null,2));
