import fs from 'node:fs';import {simulate} from './simulate-three-builds';
import {COST_BALANCE} from '../src/city-balance';import {createCity} from '../src/city-core';
const rows:any[]=[];
for(const factor of [.4,.5]){COST_BALANCE.lateAdvancedFactor=factor;for(const mode of ['precision','area','automation'] as const)for(const ads of ['none','rewarded'] as const){const r=simulate(mode,2,false,createCity(),60*60000,false,{advice:true,ads,audit:ads==='rewarded'?'all':false});const row={factor,mode,ads,minutes:r.wallMinutes,nodes:Math.max(0,...r.bursts.map(b=>b.newNodes)),ranks:Math.max(0,...r.bursts.map(b=>b.ranks)),ready:r.ready};rows.push(row);console.log(JSON.stringify(row));fs.writeFileSync('verification/ad-entry-tuning.json',JSON.stringify(rows,null,2));}}
