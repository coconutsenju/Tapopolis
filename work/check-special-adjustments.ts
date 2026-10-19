import fs from 'node:fs';
import {COST_BALANCE} from '../src/city-balance';
import {prestige,PERKS,canBuySkill,skillCost,purchaseSkill,type CityState} from '../src/city-core';
import {simulate} from './simulate-three-builds';
COST_BALANCE.chapterPrices[5]=8;
COST_BALANCE.chapterPrices[9]=90;
for(const [chapter,mode,patrol] of [[6,'automation','avoid'],[10,'precision','avoid'],[10,'area','mistake'],[10,'automation','avoid']] as const){
 const s:CityState=JSON.parse(fs.readFileSync(`verification/special-state-${mode}-${patrol}-${chapter-1}.json`,'utf8'));
 prestige(s);
 for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
 const r=simulate(mode,2,false,s,180*60000,false,{advice:true,patrol});
 console.log(JSON.stringify({chapter,mode,patrol,minutes:r.wallMinutes,ready:r.ready,nodes:r.learned,tail:r.tailMinutes,gap:r.maxPurchaseGapMinutes}));
}
