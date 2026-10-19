import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import {simulate} from './simulate-three-builds';
import {createCity,prestige,PERKS,SKILLS,chapterUnlocked,canBuySkill,skillCost,purchaseSkill} from '../src/city-core';
import {CITY_BALANCE,COST_BALANCE} from '../src/city-balance';
import {AD_BALANCE} from '../src/city-ads-model';
const requested=process.argv.find(a=>a.startsWith('--mode='))?.slice(7);const modes=['precision','area','automation'] as const;assert.ok(!requested||modes.includes(requested as any));const suffix=requested?'-'+requested:'';const output=(name:string)=>`verification/ad-economy${suffix}${name}.json`;const sourceFingerprint=createHash('sha256').update(fs.readdirSync('src').filter(n=>n.startsWith('city')&&n.endsWith('.ts')).sort().map(n=>n+'\n'+fs.readFileSync('src/'+n,'utf8')).join('\n')).digest('hex');const reports:any[]=[],violations:string[]=[];
for(const mode of modes.filter(m=>!requested||m===requested))for(const ads of ['none','fullscreen','rewarded'] as const){
 const s=createCity();
 for(let chapter=0;chapter<10;chapter++){
  const r=simulate(mode,2,false,s,(ads==='none'?240:300)*60000,false,{advice:true,patrol:'avoid',ads,audit:'all'});
  const available=SKILLS.filter(n=>chapterUnlocked(s,n)),ranks=available.reduce((a,n)=>a+n.max,0),maxNodes=Math.max(...r.bursts.map(b=>b.newNodes)),maxRanks=Math.max(...r.bursts.map(b=>b.ranks));
  const row={mode,ads,chapter:chapter+1,minutes:r.wallMinutes,activeMinutes:r.activeMinutes,fullAds:r.fullAds,rewardAds:r.rewardAds,adMinutes:r.adMinutes,ready:r.ready,nodes:r.learned,maxNodes,maxRanks,available:available.length,availableRanks:ranks,tail:r.tailMinutes};
  reports.push(row);console.log(JSON.stringify(row));fs.writeFileSync(output('-progress'),JSON.stringify({complete:false,reports},null,2));
  fs.writeFileSync(`verification/ad-state-${mode}-${ads}-${chapter+1}.json`,JSON.stringify(s));
  assert.ok(r.ready);if(maxNodes>=available.length*.25)violations.push(`${mode}/${ads}/${chapter+1}: node burst ${maxNodes}`);if(maxRanks>=ranks*.25)violations.push(`${mode}/${ads}/${chapter+1}: rank burst ${maxRanks}`);
  if(chapter===0&&ads==='none')assert.ok(r.wallMinutes>=20&&r.wallMinutes<=30);
  assert.ok(prestige(s));for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
 }
}
for(const mode of ['precision','area','automation']){const rows=reports.filter(r=>r.mode===mode&&r.ads==='none');for(let i=1;i<rows.length;i++)if(rows[i].minutes<=rows[i-1].minutes)violations.push(`${mode}: free chapter ${i+1} shortened`);}
fs.writeFileSync(output('-violations'),JSON.stringify(violations,null,2));assert.deepEqual(violations,[]);
fs.writeFileSync(output(''),JSON.stringify({complete:true,completedAt:new Date().toISOString(),model:'2 clicks/s, 3 purchases, 6s menus, every eligible ad filled, 30s ad; ten consecutive chapters; every payout audited with one-rank and max-rank purchases',config:{sourceFingerprint,dependencyRule:'advanced and expanded ordinary nodes require full parent ranks; saturated effects satisfy ordinary prerequisites',advancedFactor:COST_BALANCE.advancedFactor,goals:CITY_BALANCE.prestigeCurve,prices:COST_BALANCE.chapterPrices,lateAdvancedFactor:COST_BALANCE.lateAdvancedFactor,expansionFactor:COST_BALANCE.expansionFactor,ads:AD_BALANCE},reports},null,2));
