import {visibleVehicle} from '../src/city-traffic';
import {createCity,startRun,tick,clickArea,buySkill,canBuySkill,SKILLS,DISTRICTS,districtUnlocked,prestigeGain,stats,validCity,skillCost,type CityState} from '../src/city-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';import {CITY_BALANCE} from '../src/city-balance';
import {developNetwork} from './city-strategy';
const report=[];
for(const strategy of ['active','area','automation']){
 const s=createCity();let firstUpgrade=0,firstAuto=0,firstPrestige=0;const milestones:any[]=[];const unlocks:Record<number,number>={};
 const weights=strategy==='active'?[3,2,1,1,1,2,1]:strategy==='area'?[2,3,2,1,1,1,1]:[1,1,1,2,1,2,4];
 for(let run=1;s.lifetimeTime<10800000&&run<=1500;run++){
  const district=[...DISTRICTS].reverse().find(d=>districtUnlocked(s,d.id))!.id;startRun(s,district,run*713);
  while(s.run){const candidates=s.run.targets.filter(t=>visibleVehicle(t,DISTRICTS[s.run!.district].scale)),p=stats(s);const best=candidates.map(t=>({t,score:candidates.filter(q=>Math.hypot(q.x-t.x,q.y-t.y)<=p.radius).reduce((sum,q)=>sum+1/Math.max(1,q.hp),0)})).sort((a,b)=>b.score-a.score)[0];if(best)clickArea(s,best.t.x,best.t.y);tick(s,500);}
  for(let round=0;round<200;round++){const n=SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>skillCost(s,a.id).toNumber()/weights[a.branch]-skillCost(s,b.id).toNumber()/weights[b.branch])[0];if(!n)break;buySkill(s,n.id);if(!firstUpgrade)firstUpgrade=s.lifetimeTime;if(!firstAuto&&s.skills.auto)firstAuto=s.lifetimeTime;}
  for(const level of [3,5,10,20])if(s.logistics.peakLevel>=level&&!unlocks[level])unlocks[level]=s.lifetimeTime/60000;developNetwork(s,strategy);
  if(run===1||run===10||run%100===0)milestones.push({run,minutes:Math.round(s.lifetimeTime/60000),earned:s.campaignEarned,shift:s.summary!.earned,nodes:SKILLS.filter(n=>s.skills[n.id]>0).length,district,power:stats(s).power,radius:stats(s).radius,duration:stats(s).duration,peakLevel:s.logistics.peakLevel});
  if(!validCity(s))throw Error('Invalid simulation');if(prestigeGain(s)){firstPrestige=s.lifetimeTime;break;}
 }
 const withinTarget=firstPrestige>=CITY_BALANCE.firstPrestigeTargetMinutes[0]*60000&&firstPrestige<=CITY_BALANCE.firstPrestigeTargetMinutes[1]*60000;console.log(`${strategy}: ${firstPrestige/60000} min; district XP ${s.mapExperience}`);if(!process.env.CITY_TUNING)assert.ok(withinTarget,`${strategy}: first prestige ${firstPrestige/60000} minutes outside the 20–30 minute target; levels ${s.mapExperience}`);report.push({strategy,skillRanks:Object.values(s.skills).reduce((a,b)=>a+b,0),maxSkillRanks:SKILLS.reduce((a,n)=>a+n.max,0),districtsOpen:DISTRICTS.filter(d=>districtUnlocked(s,d.id)).map(d=>d.id),unlocks,doctrine:s.logistics.doctrine,peakLevel:s.logistics.peakLevel,clicksPerSecond:2,targetMinutes:CITY_BALANCE.firstPrestigeTargetMinutes,withinTarget,firstUpgradeSeconds:firstUpgrade/1000,firstAutomationSeconds:firstAuto/1000,firstPrestigeMinutes:firstPrestige?Math.round(firstPrestige/60000):null,totalMinutes:Math.round(s.lifetimeTime/60000),earned:s.campaignEarned,nodes:SKILLS.filter(n=>s.skills[n.id]>0).length,milestones});
}
fs.mkdirSync('verification',{recursive:true});fs.writeFileSync('verification/city-simulation.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));



