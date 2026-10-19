import {createCity,startRun,tick,validCity,TRANSPORT,type CityState} from './city-core';
import {TRIALS,createChallenges,type TrialId} from './city-challenge-model';
import {makeShiftEvent,setRole,type ShiftEvent} from './city-events';
import type {SpecialRole} from './city-special';
import {clearPosition,fullyVisibleVehicle} from './city-traffic';
export function startChallenge(s:CityState,id:TrialId,choice='precision'){
 const def=TRIALS.find(t=>t.id===id);if(!def||s.run||s.challenges?.active||s.prestige.count<def.chapter||def.mode==='choice'&&!['precision','area','automation'].includes(choice))return false;
 const city=createCity();delete city.challenges;city.tutorial.enabled=false;city.logistics.districtPeaks[0]=10;city.logistics.peakLevel=10;city.logistics.doctrine=def.mode==='choice'?choice as 'precision':def.mode;
 startRun(city,0,59173+TRIALS.indexOf(def)*997);const r=city.run!;r.trialProfile=id;r.limit=r.baseLimit=30000;r.extra=0;r.spawnAt=1800;r.autoAt=city.logistics.doctrine==='automation'?1600:2000;r.contract=false;r.fleetSupport={crew:0,heavy:0};r.project='none';
 const roles:SpecialRole[]=id==='clean'?['police','police']:id==='client'?['vip','vip','vip']:id==='delivery'?Array(6).fill('column'):id==='cargo'?['cash','cash','cash']:id==='exam'?['vip','vip','service','police','police']:[];
 if(roles.length){r.event=makeShiftEvent(roles[0],r.targets.slice(0,roles.length).map(t=>t.id));}
 const placed:typeof r.targets=[];
 for(let i=0;i<r.targets.length;i++){const t=r.targets[i],role=roles[i],type=role==='cash'||role==='service'||role==='column'?2:0;t.type=type;t.maxHp=t.hp=TRANSPORT[type].hp;t.rare=false;if(role)setRole(t,role,type,TRANSPORT[type].hp);t.bornAt=0;t.variant=i%4;t.offset=130+Math.floor(i/4)*270;t.x=t.offset;t.y=[238,298,358,418][t.variant];t.angle=0;t.waiting=false;t.stopped=false;
  if(id==='client'&&i<3){t.variant=[0,2,1][i];t.offset=t.x=300+i*200;t.y=[238,298,358,418][t.variant];}
  if(id==='delivery'&&i<6){t.variant=i%3;t.offset=t.x=i<3?240:560;t.y=[238,298,358][t.variant];}
  if(!clearPosition(t,placed,18)||!fullyVisibleVehicle(t,18)){t.waiting=true;t.x=t.y=-500;}placed.push(t);
 }
 if(!validCity(city))throw Error('Неверный профиль испытания');s.challenges??=createChallenges();s.challenges.active={id,city};s.challenges.seen=true;return true;
}
export function challengeWon(id:TrialId,city:CityState){const r=city.summary,e=r?.event;if(!r||r.early)return false;return id==='clean'?r.served>=12&&(e?.fines??0)===0:id==='client'?(e?.precise??0)>=3:id==='delivery'?(e?.done??0)>=6:id==='dispatch'?(r.priorityFinishes??0)>=6&&r.clicks<=16:id==='cargo'?(e?.done??0)>=3:r.served>=12&&(e?.vip??0)>=2&&(e?.service??0)>=1&&(e?.fines??0)<=1;}
export function settleChallenge(s:CityState){const progress=s.challenges,active=progress?.active;if(!progress||!active||active.city.run||active.settled||!active.city.summary)return false;active.settled=true;const r=active.city.summary,won=challengeWon(active.id,active.city),first=won&&!progress.completed.includes(active.id);if(first)progress.completed.push(active.id);if(won)progress.best[active.id]=Math.max(progress.best[active.id]??0,r.served);progress.latest={id:active.id,won,aborted:r.early,served:r.served,fines:r.event?.fines??0,first};return true;}
export function exitChallenge(s:CityState){if(!s.challenges?.active)return false;delete s.challenges.active;return true;}
export function chooseAppearance(s:CityState,id:TrialId|null){if(s.run||s.challenges?.active||id!==null&&!s.challenges?.completed.includes(id))return false;s.challenges??=createChallenges();s.challenges.appearance=id;return true;}
export function advanceChallenge(s:CityState,delta:number){const city=s.challenges?.active?.city;if(!city)return;tick(city,delta);settleChallenge(s);}
export function challengeProgress(s:CityState){const active=s.challenges?.active;if(!active)return '';const city=active.city,r=city.run,summary=city.summary,event=r?.event??summary?.event,served=r?.served??summary?.served??0,clicks=r?.clicks??summary?.clicks??0,roles=r?Object.values(r.specialCompleted??{}):[];const count=(role:SpecialRole)=>r?roles.filter(v=>v===role).length:Number(summary?.event?.[role as 'vip'|'service']??0),done=r?.event?.completed.length??summary?.event?.done??0,fines=event?.fines??0;
 return active.id==='clean'?`${Math.min(served,12)} / 12 заказов · ${fines} / 0 наказаний`:active.id==='client'?`${Math.min(event?.precise??0,3)} / 3 точных VIP`:active.id==='delivery'?`${Math.min(done,6)} / 6 машин колонны`:active.id==='dispatch'?`${Math.min(r?.priorityFinishes??summary?.priorityFinishes??0,6)} / 6 бригадой · ${clicks} / 16 нажатий`:active.id==='cargo'?`${Math.min(done,3)} / 3 ценных грузов`:`${Math.min(served,12)} / 12 заказов · VIP ${count('vip')} / 2 · сервис ${count('service')} / 1 · ${fines} / 1 наказаний`;
}
