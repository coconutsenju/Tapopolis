import fs from 'node:fs';import assert from 'node:assert/strict';import {simulate} from './simulate-three-builds';import {createCity} from '../src/city-core';
const reports=[];
for(const mode of ['precision','area','automation'] as const)for(const farms of [false,true]){
 const cps=farms?2:1;const {state,purchases,bursts,checkpoints,...r}=simulate(mode,cps,false,createCity(),75*60000,farms,{advice:true});assert.ok(r.ready,mode+' unavailable');assert.equal(r.districts.length,6);reports.push(r);console.log(JSON.stringify({mode,cps,farms,minutes:r.wallMinutes,nodes:r.learned,garageEarned:r.garageEarned}));
}
fs.writeFileSync('verification/quality-alternative-tempo.json',JSON.stringify(reports,null,2));
