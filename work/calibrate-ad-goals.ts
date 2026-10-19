import fs from 'node:fs';import assert from 'node:assert/strict';
import {simulate} from './simulate-three-builds';
import {CITY_BALANCE,COST_BALANCE} from '../src/city-balance';
import {createCity,prestige,PERKS,SKILLS,canBuySkill,skillCost,purchaseSkill} from '../src/city-core';
if(process.argv.includes('--reuse')){const saved=JSON.parse(fs.readFileSync('verification/ad-goal-calibration-progress.json','utf8'));CITY_BALANCE.prestigeCurve.splice(0,10,...saved.goals);}
const modes=['precision','area','automation'] as const,states=modes.map(()=>createCity()),previous=[0,0,0],rows:any[]=[];const configKey=JSON.stringify({cost:COST_BALANCE,requires:SKILLS.map(n=>n.requires)});let from=0;if(process.argv.includes('--resume')&&fs.existsSync('verification/ad-calibration-checkpoint.json')){const q=JSON.parse(fs.readFileSync('verification/ad-calibration-checkpoint.json','utf8'));assert.equal(q.configKey,configKey);from=q.next;states.splice(0,3,...q.states);previous.splice(0,3,...q.previous);rows.push(...q.rows);}
for(let chapter=from;chapter<10;chapter++){
 if(chapter)CITY_BALANCE.prestigeCurve[chapter]=String(Math.max(Number(CITY_BALANCE.prestigeCurve[chapter]),Math.ceil(Number(CITY_BALANCE.prestigeCurve[chapter-1])*1.15)));
 let accepted=false;
 for(let attempt=0;attempt<32;attempt++){
  const trials=modes.map((mode,i)=>simulate(mode,2,false,structuredClone(states[i]),240*60000,false,{advice:true,ads:'none'}));
  const row={chapter:chapter+1,attempt,goal:CITY_BALANCE.prestigeCurve[chapter],minutes:trials.map(r=>r.wallMinutes),ready:trials.map(r=>r.ready),earned:trials.map(r=>r.earned)};console.log(JSON.stringify(row));rows.push(row);fs.writeFileSync('verification/ad-goal-calibration-progress.json',JSON.stringify({goals:CITY_BALANCE.prestigeCurve,rows},null,2));assert.ok(trials.every(r=>r.ready));
  if(trials.every((r,i)=>r.wallMinutes>=previous[i]+(chapter?1:0))){for(let i=0;i<modes.length;i++){states[i]=trials[i].state;previous[i]=trials[i].wallMinutes;prestige(states[i]);for(let j=0;j<3;j++){const n=PERKS.filter(n=>canBuySkill(states[i],n.id,true)).sort((a,b)=>skillCost(states[i],a.id,true).cmp(skillCost(states[i],b.id,true)))[0];if(n)purchaseSkill(states[i],n.id,'max',true);}}accepted=true;break;}
  CITY_BALANCE.prestigeCurve[chapter]=String(Math.ceil(Math.max(Number(CITY_BALANCE.prestigeCurve[chapter])*1.15,...trials.filter((r,i)=>r.wallMinutes<previous[i]+(chapter?1:0)).map(r=>Number(r.earned)*1.01))));
 }
 assert.ok(accepted,'Unable to grow chapter '+(chapter+1));fs.writeFileSync('verification/ad-calibration-checkpoint.json',JSON.stringify({configKey,next:chapter+1,states,previous,rows}));
}
fs.writeFileSync('verification/ad-goal-calibration.json',JSON.stringify({goals:CITY_BALANCE.prestigeCurve,rows},null,2));
