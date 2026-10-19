import type {CityState} from './city-core';
import {CITY_BALANCE} from './city-balance';

export const TUTORIAL_STEPS=['welcome','aim','service','finish','retry','upgrade','repeat','done','skipped'] as const;
export const LESSONS=['maps','contracts','dispatcher','protocols','prestige'] as const;
export type Lesson=typeof LESSONS[number];
export interface TutorialState {
 version:1;step:typeof TUTORIAL_STEPS[number];target:number;runId:number;
 warmupRun:number;warmupUsed:boolean;enabled:boolean;seen:Lesson[];
}
export function createTutorial(existing=false):TutorialState{return {version:1,step:existing?'done':'welcome',target:0,runId:0,warmupRun:0,warmupUsed:existing,enabled:true,seen:[]};}
export function validTutorial(t:TutorialState){const integer=(v:number)=>Number.isSafeInteger(v)&&v>=0;return !!t&&t.version===1&&TUTORIAL_STEPS.includes(t.step)&&[t.target,t.runId,t.warmupRun].every(integer)&&typeof t.warmupUsed==='boolean'&&typeof t.enabled==='boolean'&&Array.isArray(t.seen)&&t.seen.every(id=>LESSONS.includes(id))&&new Set(t.seen).size===t.seen.length&&(t.warmupRun===0||t.enabled&&['aim','service'].includes(t.step)&&t.warmupUsed&&t.warmupRun===t.runId);}
export function tutorialFrozen(s:CityState){const t=s.tutorial;return t.enabled&&!!s.run&&t.warmupRun===s.run.id&&['aim','service'].includes(t.step);}
export function syncTutorial(s:CityState){
 const t=s.tutorial,r=s.run;if(!t.enabled)return;
 if(r&&['welcome','retry'].includes(t.step)){
  t.step='aim';t.target=0;t.runId=r.id;
  if(!t.warmupUsed&&s.runs===0&&r.balanceVersion===3){t.warmupRun=r.id;t.warmupUsed=true;}
 }
 else if(r&&t.step==='repeat'){t.step='done';t.target=0;t.runId=0;t.warmupRun=0;}
 if(r&&r.id===t.runId&&t.target&&['aim','service'].includes(t.step)){
  const target=r.targets.find(q=>q.id===t.target);
  if(!target&&r.served>0){t.step='finish';t.warmupRun=0;}
  else if(!target)t.target=0;
  else if(target&&target.hp<target.maxHp)t.step='service';
 }
 if(!r&&['aim','service','finish'].includes(t.step)){
  t.warmupRun=0;t.target=0;
  t.step=s.skills.power>0?'repeat':s.summary&&s.summary.served>0?'upgrade':'retry';
 }
 if(t.step==='upgrade'&&s.skills.power>0)t.step='repeat';
}
export function skipTutorial(s:CityState){Object.assign(s.tutorial,{step:'skipped',enabled:false,target:0,runId:0,warmupRun:0});}
export function restartTutorial(s:CityState){if(s.run)return false;const warmupUsed=s.tutorial.warmupUsed;Object.assign(s.tutorial,createTutorial(s.runs>0));s.tutorial.step='welcome';s.tutorial.warmupUsed=warmupUsed||s.runs>0;return true;}
export function availableLessons(s:CityState):Lesson[]{const growth=Math.pow(CITY_BALANCE.chapterGrowth,s.prestige.count);const ready:Record<Lesson,boolean>={maps:Number(s.campaignEarned)>=CITY_BALANCE.districtUnlocks[1]*growth,contracts:s.logistics.peakLevel>=3,dispatcher:s.logistics.peakLevel>=5,protocols:s.logistics.peakLevel>=10,prestige:Number(s.campaignEarned)>=CITY_BALANCE.districtUnlocks[3]*growth};return LESSONS.filter(id=>ready[id]&&!s.tutorial.seen.includes(id));}
export function seeLesson(s:CityState,id:Lesson){if(!LESSONS.includes(id))return false;if(!s.tutorial.seen.includes(id))s.tutorial.seen.push(id);return true;}
export function existingTutorial(s:CityState){const t=createTutorial(true);s.tutorial=t;t.seen=availableLessons(s);return t;}
