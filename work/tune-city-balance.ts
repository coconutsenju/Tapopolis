import {CITY_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,canBuySkill,purchaseSkill,skillCost} from '../src/city-core';
import {simulate} from './simulate-three-builds';
import fs from 'node:fs';
const modes=['precision','area','automation'] as const;
const curve=process.argv[2]?.split(',')??['2000000','5000000','10000000','17000000','26000000','40000000','60000000','85000000','120000000','170000000'];
CITY_BALANCE.prestigeCurve.splice(0,CITY_BALANCE.prestigeCurve.length,...curve);
const rows:any[]=[];
for(const mode of modes){const s=createCity();for(let c=0;c<Number(process.argv[3]??3);c++){
 const {state,purchases,checkpoints,...r}=simulate(mode,2,false,s,90*60000);
 const row={chapter:c+1,goal:curve[c],...r};rows.push({...row,purchases,checkpoints});console.log(JSON.stringify(row));
 if(!r.ready)break;prestige(s);
 for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
}}
fs.writeFileSync('verification/balance-tuning.json',JSON.stringify({curve,rows},null,2));
