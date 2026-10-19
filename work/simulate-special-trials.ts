import fs from 'node:fs';import assert from 'node:assert/strict';import {createCity,clickArea,stats,validCity} from '../src/city-core';import {startChallenge,advanceChallenge,challengeWon} from '../src/city-challenges';import {TRIALS} from '../src/city-challenge-model';import {canService} from '../src/city-events';import {visibleVehicle} from '../src/city-traffic';import {hitsVehicle,vehicleDimensions} from '../src/city-render';
const reports=[];
for(const t of TRIALS){const root=createCity();root.prestige.count=4;startChallenge(root,t.id,'precision');const s=root.challenges!.active!.city;
while(s.run){const r=s.run,p=stats(s),all=r.targets.filter(q=>visibleVehicle(q,18)),list=all.filter(canService);let point:{x:number;y:number}|undefined;
if(t.id==='dispatch'){const active=list.find(q=>q.id===r.specialization.priority&&r.elapsed<r.specialization.until);if(!active&&r.clicks<16){const q=list[0];if(q)point=q;}}
else if(t.id==='client'){const q=list.find(q=>q.role==='vip');if(q)point=q;}
else if(t.id==='cargo'){const q=list.find(q=>q.role==='cash');if(q)point=q;}
else {const candidates=list.flatMap(q=>{const d=vehicleDimensions(q.type,18,q.role);return [q,{x:q.x,y:q.y+d.height/2+p.radius-1},{x:q.x,y:q.y-d.height/2-p.radius+1},{x:q.x+d.width/2+p.radius-1,y:q.y},{x:q.x-d.width/2-p.radius+1,y:q.y}];}).filter(q=>q.x>=0&&q.x<=1000&&q.y>=0&&q.y<=600&&!all.some(c=>c.role==='police'&&hitsVehicle(c.type,c,q.x,q.y,18,p.radius)));
point=candidates.map(q=>({q,score:list.filter(c=>hitsVehicle(c.type,c,q.x,q.y,18,p.radius)).reduce((a,c)=>a+(c.role?3:1)/c.hp,0)})).sort((a,b)=>b.score-a.score)[0]?.q;}
if(point)clickArea(s,point.x,point.y);advanceChallenge(root,500);assert.ok(validCity(root));}
if(t.id==='client')fs.writeFileSync('verification/trial-client-cleared-2026-10-12.json',JSON.stringify(root,null,2));const summary=s.summary!,won=challengeWon(t.id,s),row={id:t.id,won,served:summary.served,clicks:summary.clicks,priority:summary.priorityFinishes,event:summary.event};reports.push(row);console.log(JSON.stringify(row));}
fs.writeFileSync('verification/special-trials-model-2026-10-12.json',JSON.stringify(reports,null,2));assert.ok(reports.every(r=>r.won),'At least one fixed profile is not reachable by the scripted strategy');
