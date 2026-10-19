import fs from 'node:fs';import {simulate} from './simulate-three-builds';import {createCity,ADVICE_WEIGHTS} from '../src/city-core';
const candidates=[[2,1,1,4,1,3,4,.5],[2,1,1,3,2,3,4,.5],[2,1,1,4,1,3,6,.5],[3,1,1,3,2,3,4,.5]];
const results=[];
for(const weights of candidates){ADVICE_WEIGHTS.automation=weights;const r=simulate('automation',2,false,createCity(),45*60000,false,{purchase:'one',advice:true});const report={weights,ready:r.ready,minutes:r.wallMinutes,nodes:r.learned,maxGap:r.maxPurchaseGapMinutes};results.push(report);console.log(JSON.stringify(report));}
fs.writeFileSync('verification/quality-advice-scan.json',JSON.stringify(results,null,2));
