import {advance,fresh,valid,type State} from './economy';
export const KEY='dream-city-prototype-v1';
export interface Store{getItem(key:string):string|null;setItem(key:string,value:string):void}
export function session(storage:Store,now=Date.now()){
 const raw=storage.getItem(KEY);let state:State;
 if(raw!==null){try{state=JSON.parse(raw);if(!valid(state))throw Error('invalid');}catch{storage.setItem(`${KEY}-backup-${now}`,raw);throw Error('Не удалось прочитать прогресс. Исходное сохранение и резервная копия сохранены.');}}
 else state=fresh(now);
 advance(state,now,true);
 if(storage.getItem(KEY)!==raw)throw Error('Прогресс изменился в другой вкладке. Обнови страницу.');
 let expected=JSON.stringify(state);storage.setItem(KEY,expected);
 return {get state(){return structuredClone(state);},transact<T>(change:(draft:State)=>T,at=Date.now(),offline=false):T{
  if(storage.getItem(KEY)!==expected)throw Error('Игра открыта в другой вкладке. Обнови страницу, чтобы продолжить.');
  const draft=structuredClone(state);advance(draft,at,offline);const result=change(draft);draft.revision++;
  if(!valid(draft))throw Error('Действие не прошло проверку.');const encoded=JSON.stringify(draft);storage.setItem(KEY,encoded);if(storage.getItem(KEY)!==encoded)throw Error('Не удалось сохранить прогресс.');state=draft;expected=encoded;return result;
 }};
}
