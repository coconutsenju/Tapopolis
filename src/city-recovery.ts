import {citySession,CITY_KEY} from './city-storage';
import {decimal,type CityState} from './city-core';
import type {Store} from './storage';

export interface RecoveryStore extends Store {readonly length:number;key(index:number):string|null}
export interface RecoveryCopy {key:string;raw:string;state:CityState}

// Migrations run against a disposable store. Merely viewing backups never writes them.
function readCopy(raw:string):CityState|null {
 const values=new Map([[CITY_KEY,raw]]);
 try{return citySession({getItem:k=>values.get(k)??null,setItem:(k,v)=>{values.set(k,v);}}).state;}catch{return null;}
}
export function recoveryCopies(store:RecoveryStore):RecoveryCopy[] {
 const copies:RecoveryCopy[]=[];
 for(let i=0;i<store.length;i++){const key=store.key(i);if(!key?.startsWith(CITY_KEY+'-'))continue;const raw=store.getItem(key);if(raw===null)continue;const state=readCopy(raw);if(state&&!copies.some(c=>c.raw===raw))copies.push({key,raw,state});}
 return copies.sort((a,b)=>b.state.prestige.count-a.state.prestige.count||b.state.runs-a.state.runs||decimal(b.state.lifetimeEarned).cmp(a.state.lifetimeEarned));
}
export function restoreCopy(store:Store,copy:RecoveryCopy,expected:string|null,now=Date.now()):void {
 if(store.getItem(CITY_KEY)!==expected||store.getItem(copy.key)!==copy.raw)throw Error('Сохранение изменилось в другой вкладке. Обнови страницу перед восстановлением.');
 const state=readCopy(copy.raw);if(!state)throw Error('Эта копия не прошла проверку. Выбери другую.');
 // Preserve the damaged current bytes before touching the primary key.
 if(expected!==null){const key=CITY_KEY+'-before-recovery-'+now;store.setItem(key,expected);if(store.getItem(key)!==expected)throw Error('Не удалось сохранить исходные данные. Восстановление остановлено.');}
 // A restored local branch must be compared with the cloud again, rather than overwriting it.
 store.setItem('dream-city-cloud-base','');
 if(store.getItem(CITY_KEY)!==expected||store.getItem(copy.key)!==copy.raw)throw Error('Сохранение изменилось в другой вкладке. Обнови страницу.');
 const encoded=JSON.stringify(state);store.setItem(CITY_KEY,encoded);if(store.getItem(CITY_KEY)!==encoded)throw Error('Не удалось записать копию. Исходные данные остаются в резерве.');
}
