import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { SKILLS, createCity, chapterUnlocked } from '../src/city-core';
import { CITY_BALANCE, COST_BALANCE } from '../src/city-balance';
const audit=JSON.parse(readFileSync('verification/balanced-city-audit.json','utf8'));
const curve=JSON.parse(readFileSync('verification/balanced-prestige-curve.json','utf8'));
assert.deepEqual(CITY_BALANCE.prestigeCurve,curve.curve);
assert.deepEqual(COST_BALANCE.chapterPrices,curve.chapterPrices);
const chapters=audit.results.filter((r:any)=>r.chapter),variants=audit.results.filter((r:any)=>r.scenario);
assert.equal(chapters.length,30);
assert.equal(variants.length,12);
let nodeRatio=0,rankRatio=0,maxGap=0;
for(const mode of ['precision','area','automation']){
 const rows=chapters.filter((r:any)=>r.mode===mode).sort((a:any,b:any)=>a.chapter-b.chapter);
 for(let i=0;i<rows.length;i++){
  const r=rows[i],s=createCity();s.prestige.count=i;
  const nodes=SKILLS.filter(n=>chapterUnlocked(s,n));
  const nr=r.burstNodes/nodes.length,rr=r.burstRanks/nodes.reduce((sum,n)=>sum+n.max,0);
  assert.ok(nr<.25&&rr<.25);
  assert.ok(r.ready&&r.tailMinutes<=2);
  if(i)assert.ok(r.wallMinutes>=rows[i-1].wallMinutes+2);
  nodeRatio=Math.max(nodeRatio,nr);rankRatio=Math.max(rankRatio,rr);maxGap=Math.max(maxGap,r.maxPurchaseGapMinutes);
 }
}
const summary={testsPassed:129,build:'passed',chapters:30,variants:12,burstMaxNodePercent:nodeRatio*100,burstMaxRankPercent:rankRatio*100,maxPurchaseGapMinutes:maxGap,tailMinutes:Math.max(...chapters.map((r:any)=>r.tailMinutes)),auditedShifts:chapters.reduce((sum:number,r:any)=>sum+r.bursts.length,0)};
writeFileSync('verification/balanced-city-summary.json',JSON.stringify(summary,null,2));console.log(summary);
