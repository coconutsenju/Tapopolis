import Decimal from 'decimal.js';
import {SPECIAL_BALANCE,SPECIAL_NAMES,SPECIAL_ROLES,type SpecialRole} from './city-special';
import {TRANSPORT} from './city-transport';
import {availableTraffic} from './city-vehicle-unlocks';
import {vehicleDimensions,type VehiclePose} from './city-render';
import type {CityState,Run,Target} from './city-core';
export interface ShiftEvent {version:1;kind:SpecialRole;participants:number[];completed:number[];precise:number;bonus:string;policeUntil:number;fines:number;supportUntil:number;contract?:'vip'|'column'|'priority'}
export interface CityEvents {cycles:number[];issued?:number[];seen:SpecialRole[]}
export interface EventResult {kind:SpecialRole;done:number;total:number;precise:number;vip:number;cash:number;service:number;bonus:string;fines:number}
const integer=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
export const createEvents=():CityEvents=>({cycles:Array(6).fill(0),issued:Array(6).fill(-1),seen:[]});
export function validEvents(e:CityEvents|undefined){return e===undefined||!!e&&Array.isArray(e.cycles)&&e.cycles.length===6&&e.cycles.every(integer)&&(e.issued===undefined||Array.isArray(e.issued)&&e.issued.length===6&&e.issued.every((v,i)=>Number.isSafeInteger(v)&&v>=-1&&v<=e.cycles[i]))&&Array.isArray(e.seen)&&new Set(e.seen).size===e.seen.length&&e.seen.every(r=>SPECIAL_ROLES.includes(r));}
export function validShiftEvent(e:ShiftEvent|undefined){return e===undefined||!!e&&e.version===1&&SPECIAL_ROLES.includes(e.kind)&&Array.isArray(e.participants)&&e.participants.length>0&&e.participants.length<=12&&new Set(e.participants).size===e.participants.length&&e.participants.every(integer)&&Array.isArray(e.completed)&&new Set(e.completed).size===e.completed.length&&e.completed.every(id=>e.participants.includes(id))&&integer(e.precise)&&e.precise<=e.completed.length&&integer(e.fines)&&[e.policeUntil,e.supportUntil].every(v=>Number.isFinite(v)&&v>=0&&v<=126000)&&typeof e.bonus==='string'&&new Decimal(e.bonus).isFinite()&&new Decimal(e.bonus).gte(0)&&(e.contract===undefined||['vip','column','priority'].includes(e.contract));}
export function validEventResult(e:EventResult|undefined){return e===undefined||!!e&&SPECIAL_ROLES.includes(e.kind)&&[e.done,e.total,e.precise,e.vip,e.cash,e.service,e.fines].every(integer)&&e.total>0&&e.total<=12&&e.done<=e.total&&e.precise<=e.done&&typeof e.bonus==='string'&&new Decimal(e.bonus).isFinite()&&new Decimal(e.bonus).gte(0);}
export const policeActive=(r:Run|undefined|null)=>!!r?.event&&r.elapsed<r.event.policeUntil;
export const canService=(t:Target)=>t.role!=='police';
export function nextEvent(s:CityState,district:number,level:number,duration:number):SpecialRole|null{
 if(s.prestige.count<SPECIAL_BALANCE.minimumChapter||level<SPECIAL_BALANCE.minimumLevel||duration<SPECIAL_BALANCE.minimumDuration)return null;
 const count=s.events?.cycles[district]??0;if(s.events?.issued?.[district]===count)return null;
 if(district!==4&&count%3===2)return 'police';
 const index=district===4?count:count-Math.floor(count/3);
 return (['vip','cash','service','column'] as SpecialRole[])[index%4];
}
export function roleType(role:SpecialRole,district:number,level:number,pool:readonly number[]){
 const available=availableTraffic(pool,district,level),preferred=role==='police'?0:district<2?role==='vip'?0:2:district===2?role==='vip'?5:2:district===3?role==='vip'?6:2:district===4?role==='cash'?14:13:role==='cash'?16:role==='service'?9:4;
 return role==='police'?0:available.includes(preferred)?preferred:available[0];
}
export function setRole(t:Target,role:SpecialRole,type:number,hp:number){t.type=type;t.role=role;t.rare=false;t.maxHp=t.hp=hp*(role==='vip'?SPECIAL_BALANCE.vipWork:role==='cash'?SPECIAL_BALANCE.cashWork:1);t.preciseWork=0;}
export function makeShiftEvent(kind:SpecialRole,participants:number[]):ShiftEvent{return {version:1,kind,participants,completed:[],precise:0,bonus:'0',policeUntil:0,fines:0,supportUntil:0};}
export function centralHit(t:Target,pose:VehiclePose,x:number,y:number,units:number){const d=vehicleDimensions(t.type,units,t.role),dx=x-pose.x,dy=y-pose.y,c=Math.cos(pose.angle),z=Math.sin(pose.angle);return Math.abs(dx*c+dy*z)<=d.width*.25&&Math.abs(-dx*z+dy*c)<=d.height*.35;}
export function eventReward(t:Target,base:Decimal){return base.mul(t.role==='vip'?SPECIAL_BALANCE.vipPay*((t.preciseWork??0)>=t.maxHp*.5?SPECIAL_BALANCE.vipPrecisionPay:1):t.role==='cash'?SPECIAL_BALANCE.cashPay:1).floor();}
export function eventCompleted(r:Run,t:Target,reward:Decimal){const e=r.event;if(!e||!e.participants.includes(t.id)||e.completed.includes(t.id))return new Decimal(0);e.completed.push(t.id);r.specialCompleted??={};r.specialCompleted[t.id]=t.role!;if(t.role==='vip'&&(t.preciseWork??0)>=t.maxHp*.5)e.precise++;if(t.role==='service')e.supportUntil=Math.min(r.limit,r.elapsed+SPECIAL_BALANCE.supportDuration);if(e.kind==='column'){e.bonus=new Decimal(e.bonus).plus(reward).toString();if(e.completed.length===e.participants.length){const bonus=new Decimal(e.bonus).mul(SPECIAL_BALANCE.columnPay).floor();e.bonus=bonus.toString();return bonus;}}return new Decimal(0);}
export function eventResult(r:Run):EventResult|undefined{const e=r.event;return e?{kind:e.kind,done:e.completed.length,total:e.participants.length,precise:e.precise,vip:e.completed.filter(id=>r.specialCompleted?.[id]==='vip').length,cash:e.completed.filter(id=>r.specialCompleted?.[id]==='cash').length,service:e.completed.filter(id=>r.specialCompleted?.[id]==='service').length,bonus:e.kind==='column'&&e.completed.length===e.participants.length?e.bonus:'0',fines:e.fines}:undefined;}
export function settleEvent(s:CityState,r:Run,early:boolean){if(!r.eventCycle||early||r.trialProfile)return;s.events??=createEvents();s.events.cycles[r.district]++;if(r.event&&!s.events.seen.includes(r.event.kind))s.events.seen.push(r.event.kind);}
export function eventDescription(kind:SpecialRole){return kind==='police'?'Не касайся патруля кругом. Ошибка: радиус 1 на 5 секунд.':kind==='vip'?'Оплата ×3. Половина работы в центре корпуса: ещё +25%.':kind==='cash'?'Прочный груз: работа ×2, оплата ×4.':kind==='service'?'Заверши заказ: бригады +30% на 6 секунд.':'Заверши три доставки: +25% к их сумме.';}
export function eventTitle(r:Run){return r.event?SPECIAL_NAMES[r.event.kind]:'';}
