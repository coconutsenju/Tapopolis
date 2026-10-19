import fs from 'node:fs';import {simulate} from './simulate-three-builds';
import {CITY_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,SKILLS,chapterUnlocked,canBuySkill,skillCost,purchaseSkill} from '../src/city-core';
CITY_BALANCE.prestigeCurve.splice(0,10,...JSON.parse(fs.readFileSync('verification/ad-goal-calibration-progress.json','utf8')).goals);
const rows:any[]=[];
for(const mode of ['precision','area','automation'] as const){const s=createCity();for(let chapter=1;chapter<=3;chapter++){
 const r=simulate(mode,2,false,s,180*60000,false,{advice:true,ads:'rewarded',audit:'all'}),available=SKILLS.filter(n=>chapterUnlocked(s,n));const row={mode,chapter,minutes:r.wallMinutes,nodes:Math.max(...r.bursts.map(b=>b.newNodes)),ranks:Math.max(...r.bursts.map(b=>b.ranks)),available:available.length,availableRanks:available.reduce((a,n)=>a+n.max,0)};rows.push(row);console.log(JSON.stringify(row));fs.writeFileSync('verification/ad-first-budgets.json',JSON.stringify(rows,null,2));prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
}}
