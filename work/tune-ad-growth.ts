import fs from 'node:fs';
import {simulate} from './simulate-three-builds';
import {COST_BALANCE} from '../src/city-balance';
import {prestige,PERKS,canBuySkill,skillCost,purchaseSkill,type CityState} from '../src/city-core';
function advance(s:CityState){prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}}
for(const [mode,chapter,prices] of [['precision',3,[2.05,2.2,2.35]],['area',7,[20,22,24]]] as const){
 const base=JSON.parse(fs.readFileSync(`verification/ad-state-${mode}-none-${chapter-1}.json`,'utf8')) as CityState;
 for(const price of prices){COST_BALANCE.chapterPrices[chapter-1]=price;const s=structuredClone(base);advance(s);const r=simulate(mode,2,false,s,180*60000,false,{advice:true,ads:'none'});console.log(JSON.stringify({mode,chapter,price,minutes:r.wallMinutes}));}
}
