import {developNetwork} from './city-strategy';
import {visibleVehicle} from '../src/city-traffic';
import {createCity,startRun,tick,clickArea,SKILLS,PERKS,buySkill,canBuySkill,skillCost,stats,prestige,prestigeGain,DISTRICTS,districtUnlocked,validCity} from '../src/city-core';import fs from 'node:fs';
const s=createCity(),chapters:any[]=[],days:any[]=[];let nextDay=900000,run=0,lastTime=0;
while((s.prestige.count<10||days.length<30)&&s.lifetimeTime<360000000){
 const district=[...DISTRICTS].reverse().find(d=>districtUnlocked(s,d.id))!.id;startRun(s,district,++run*713);
 while(s.run){const p=stats(s),list=s.run.targets.filter(t=>visibleVehicle(t,DISTRICTS[s.run!.district].scale));const best=list.map(t=>({t,score:list.filter(q=>Math.hypot(q.x-t.x,q.y-t.y)<=p.radius).reduce((a,q)=>a+1/Math.max(1,q.hp),0)})).sort((a,b)=>b.score-a.score)[0];if(best)clickArea(s,best.t.x,best.t.y);tick(s,500);}
 for(let i=0;i<200;i++){const n=SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>skillCost(s,a.id).cmp(skillCost(s,b.id)))[0];if(!n)break;buySkill(s,n.id);}
 developNetwork(s);
 while(s.lifetimeTime>=nextDay&&days.length<30){days.push({day:days.length+1,activeMinutes:15,prestiges:s.prestige.count,lifetimeEarned:s.lifetimeEarned,nodes:SKILLS.filter(n=>s.skills[n.id]>0).length});nextDay+=900000;}
 const gain=prestigeGain(s);if(gain){if(s.prestige.count<10)chapters.push({prestige:s.prestige.count+1,chapterMinutes:Math.round((s.lifetimeTime-lastTime)/60000),totalMinutes:Math.round(s.lifetimeTime/60000),earned:s.campaignEarned,reward:gain});console.log(`Chapter ${s.prestige.count+1}: ${Math.round((s.lifetimeTime-lastTime)/60000)} min`);lastTime=s.lifetimeTime;prestige(s);for(let i=0;i<100;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(!n)break;buySkill(s,n.id,true);}}
 if(!validCity(s))throw Error('Invalid progression');
}
const report={model:'2 accurate clicks/sec, auto-purchase lowest cost, no wall time spent in menus',firstTen:chapters,thirtyDaysAtFifteenMinutes:days,reachedTen:s.prestige.count>=10,completedThirtyDays:days.length===30,totalHours:s.lifetimeTime/3600000};fs.writeFileSync('verification/city-long-simulation.json',JSON.stringify(report,null,2));console.log(JSON.stringify({firstTen:chapters,reachedTen:report.reachedTen,completedThirtyDays:report.completedThirtyDays,totalHours:report.totalHours},null,2));



