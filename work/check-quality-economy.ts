import fs from 'node:fs';import {simulate} from './simulate-three-builds';import {createCity} from '../src/city-core';
const reports=[];
for(const mode of ['precision','area','automation'] as const)for(const purchase of ['one','max'] as const){
 if(process.argv.includes('--auto')&&mode!=='automation')continue;const r=simulate(mode,2,false,createCity(),65*60000,false,{purchase,advice:true});
 const report={mode,purchase,ready:r.ready,minutes:r.wallMinutes,nodes:r.learned,ranks:r.ranks,maxPurchaseGap:r.maxPurchaseGapMinutes,spent:r.spent,earned:r.earned,medals:r.state.passport?.earned.length??0};reports.push(report);console.log(JSON.stringify(report));
}
fs.writeFileSync('verification/quality-economy.json',JSON.stringify(reports,null,2));
