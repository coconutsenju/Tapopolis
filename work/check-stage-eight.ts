import fs from 'node:fs';
import {COST_BALANCE} from '../src/city-balance';
import {prestige,PERKS,canBuySkill,skillCost,purchaseSkill,type CityState} from '../src/city-core';
import {simulate} from './simulate-three-builds';
COST_BALANCE.chapterPrices[7]=36;
const s:CityState=JSON.parse(fs.readFileSync('verification/special-state-area-mistake-7.json','utf8'));
prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
const r=simulate('area',2,false,s,180*60000,false,{advice:true,patrol:'mistake'});
console.log(JSON.stringify({chapter:8,minutes:r.wallMinutes,ready:r.ready,nodes:r.learned,tail:r.tailMinutes}));
