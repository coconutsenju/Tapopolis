import type {CityState,Run} from './city-core';
export interface ShiftService {manual:number[];automatic:number;precise:number}
export interface CityPassport {earned:string[];best:Record<string,number>}
const native=[0,3,5,6,13,16];
const titles=[['Первый класс','Своя улица','Точная рука'],['Ритм центра','Общественный сервис','Большой охват'],['Надёжный причал','Морская служба','Портовая команда'],['Чистое небо','Авиасервис','Точность посадки'],['По расписанию','Железнодорожник','Работа на три пути'],['Смена завода','Промышленный сервис','Цех без остановок']];
export const SERVICE_MEDALS=titles.flatMap((names,district)=>names.map((name,tier)=>({id:`service-${district}-${tier}`,district,tier,name,level:[3,5,10][tier],goal:tier===0?12:tier===1?4:[1,4].includes(district)?4:6,type:native[district],mode:['precision','area','automation','precision','area','automation'][district] as 'precision'|'area'|'automation'})));
export function createShiftService():ShiftService{return {manual:Array(19).fill(0),automatic:0,precise:0};}
export function validShiftService(q:ShiftService|undefined){return q===undefined||!!q&&Array.isArray(q.manual)&&q.manual.length===19&&q.manual.every(v=>Number.isSafeInteger(v)&&v>=0)&&Number.isSafeInteger(q.automatic)&&q.automatic>=0&&Number.isSafeInteger(q.precise)&&q.precise>=0;}
export function validPassport(q:CityPassport|undefined){return q===undefined||!!q&&Array.isArray(q.earned)&&new Set(q.earned).size===q.earned.length&&q.earned.every(id=>SERVICE_MEDALS.some(n=>n.id===id))&&!!q.best&&Object.entries(q.best).every(([id,v])=>SERVICE_MEDALS.some(n=>n.id===id)&&Number.isSafeInteger(v)&&v>=0);}
export function validMedalAwards(value:unknown,district:number){return value===undefined||Array.isArray(value)&&value.length<=3&&new Set(value).size===value.length&&value.every(id=>SERVICE_MEDALS.some(n=>n.id===id&&n.district===district));}
export function medalProgress(r:Run,n:typeof SERVICE_MEDALS[number]){
 if(n.district!==r.district||!r.serviceRecord)return 0;
 return n.tier===0?r.served:n.tier===1?r.serviceRecord.manual[n.type]:n.mode==='precision'?(r.preciseBursts??0):n.mode==='area'?(r.groupFinishes??0):(r.priorityFinishes??0);
}
export function settlePassport(s:CityState,r:Run,early:boolean){
 if(early||!r.serviceRecord)return [];
 s.passport??={earned:[],best:{}};const earned:string[]=[];
 for(const n of SERVICE_MEDALS.filter(n=>n.district===r.district&&r.mapLevel>=n.level)){
  const score=medalProgress(r,n);s.passport.best[n.id]=Math.max(s.passport.best[n.id]??0,score);
  if(score>=n.goal&&!s.passport.earned.includes(n.id)){s.passport.earned.push(n.id);earned.push(n.id);}
 }return earned;
}
export function medalTask(n:typeof SERVICE_MEDALS[number],vehicle:string){return n.tier===0?'Заверши 12 заказов за одну полную смену':n.tier===1?`Заверши попаданиями 4 заказа «${vehicle}» за одну смену`:n.mode==='precision'?'Вызови 6 точных импульсов за одну смену':n.mode==='area'?'Четыре раза заверши группой минимум два заказа за одну смену':'Бригада должна завершить 6 назначенных тобой целей за одну смену';}
export function nextMedal(s:CityState,district=s.run?.district??s.district){return SERVICE_MEDALS.find(n=>n.district===district&&!s.passport?.earned.includes(n.id));}
