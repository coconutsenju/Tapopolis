import fs from 'node:fs';import {simulate} from './simulate-three-builds';
import {prestige,PERKS,canBuySkill,skillCost,purchaseSkill,type CityState} from '../src/city-core';
const s=JSON.parse(fs.readFileSync('verification/ad-state-precision-rewarded-5.json','utf8')) as CityState;
prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
const r=simulate('precision',2,false,s,180*60000,false,{advice:true,ads:'rewarded',audit:'all'});
const rows=['one','max'].map(quantity=>({quantity,nodes:Math.max(...r.bursts.filter(b=>b.quantity===quantity).map(b=>b.newNodes)),ranks:Math.max(...r.bursts.filter(b=>b.quantity===quantity).map(b=>b.ranks))}));
console.log(JSON.stringify({minutes:r.wallMinutes,rows}));fs.writeFileSync('verification/ad-budget-candidate.json',JSON.stringify({minutes:r.wallMinutes,rows,worst:r.bursts.filter(b=>b.quantity==='one').sort((a,b)=>b.newNodes-a.newNodes)[0]},null,2));
