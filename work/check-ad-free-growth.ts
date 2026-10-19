import fs from 'node:fs';import assert from 'node:assert/strict';
import {simulate} from './simulate-three-builds';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill} from '../src/city-core';
const rows:any[]=[];
for(const mode of ['precision','area','automation'] as const){const s=createCity();let previous=0;
 for(let chapter=1;chapter<=10;chapter++){
  const r=simulate(mode,2,false,s,180*60000,false,{advice:true,ads:'none'});const row={mode,chapter,minutes:r.wallMinutes,ready:r.ready,shortened:r.wallMinutes<=previous};rows.push(row);console.log(JSON.stringify(row));fs.writeFileSync('verification/ad-free-growth.json',JSON.stringify(rows,null,2));previous=r.wallMinutes;assert.ok(r.ready);
  prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
 }
}
assert.equal(rows.some(r=>r.shortened),false);
