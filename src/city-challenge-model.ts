import type {CityState} from './city-core';
export const TRIALS=[
 {id:'clean',name:'Чистый маршрут',chapter:2,mode:'balanced',emblem:'Служба порядка',goal:'12 заказов. Два патруля. Ни одного наказания.'},
 {id:'client',name:'Особый клиент',chapter:2,mode:'precision',emblem:'Премиальный сервис',goal:'Три VIP: не менее половины работы по каждому — в центре корпуса.'},
 {id:'delivery',name:'Колонна доставки',chapter:3,mode:'area',emblem:'Грузовой терминал',goal:'Заверши две колонны — все шесть отмеченных машин.'},
 {id:'dispatch',name:'Работа диспетчера',chapter:3,mode:'automation',emblem:'Диспетчерский центр',goal:'Шесть приоритетных завершений бригадой. Максимум 16 ручных нажатий.'},
 {id:'cargo',name:'Ценный груз',chapter:4,mode:'balanced',emblem:'Надёжная доставка',goal:'Заверши три инкассаторских заказа.'},
 {id:'exam',name:'Городской экзамен',chapter:4,mode:'choice',emblem:'Мастер города',goal:'12 заказов, два VIP и сервисный фургон. Не более одного наказания.'}
] as const;
export type TrialId=typeof TRIALS[number]['id'];
export interface TrialResult {id:TrialId;won:boolean;aborted:boolean;served:number;fines:number;first:boolean}
export interface Challenges {completed:TrialId[];best:Partial<Record<TrialId,number>>;appearance:TrialId|null;seen:boolean;active?:{id:TrialId;city:CityState;settled?:boolean};latest?:TrialResult}
export const createChallenges=():Challenges=>({completed:[],best:{},appearance:null,seen:false});
export const trialId=(v:unknown):v is TrialId=>TRIALS.some(t=>t.id===v);
const integer=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
export function validChallenges(q:Challenges|undefined,valid:(v:unknown)=>boolean):boolean{return q===undefined||!!q&&Array.isArray(q.completed)&&new Set(q.completed).size===q.completed.length&&q.completed.every(trialId)&&!!q.best&&Object.entries(q.best).every(([id,n])=>trialId(id)&&integer(n))&&(q.appearance===null||q.completed.includes(q.appearance))&&typeof q.seen==='boolean'&&(!q.active||trialId(q.active.id)&&q.active.city?.challenges===undefined&&valid(q.active.city)&&(!q.active.city.run||q.active.city.run.trialProfile===q.active.id)&&(q.active.settled===undefined||typeof q.active.settled==='boolean'))&&(!q.latest||trialId(q.latest.id)&&[q.latest.won,q.latest.aborted,q.latest.first].every(v=>typeof v==='boolean')&&[q.latest.served,q.latest.fines].every(integer));}
