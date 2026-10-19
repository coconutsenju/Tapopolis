import {translateMarkup,translateText} from './city-i18n';
import {recoveryCopies,restoreCopy,type RecoveryStore} from './city-recovery';
import {CITY_KEY} from './city-storage';
import {formatMoney} from './city-core';

export function showRecovery(app:HTMLElement,store:RecoveryStore|undefined,error:unknown){
 app.innerHTML=translateMarkup('<main class="save-recovery"><section><span class="eyebrow">СОХРАНЕНИЯ</span><h1>Восстановим твой город.</h1><p class="recovery-error" role="status"></p><p>Текущие данные остаются на устройстве. Можно выбрать проверенную резервную копию. Она заменит текущий прогресс; исходные данные тоже будут сохранены отдельно.</p><div class="recovery-copies"></div><button class="secondary" data-recovery-retry>Повторить загрузку</button><button class="secondary" data-recovery-export>Скачать сохранения</button></section></main>');
 const message=app.querySelector<HTMLElement>('.recovery-error')!;message.textContent=translateText(error instanceof Error?error.message:'Не удалось открыть сохранение.');
 let expected:string|null,copies:ReturnType<typeof recoveryCopies>;
 try{if(!store)throw Error('storage unavailable');expected=store.getItem(CITY_KEY);copies=recoveryCopies(store);}catch{message.textContent+=translateText(' Браузер не разрешает читать хранилище. Разреши сохранение данных для игры и повтори загрузку.');copies=[];expected=null;}
 const list=app.querySelector('.recovery-copies')!;
 if(!copies.length)list.textContent=translateText('Доступных проверенных копий пока нет. Скачай исходные данные, чтобы сохранить их для восстановления.');
 for(const copy of copies){const button=document.createElement('button');button.className='secondary';button.textContent=translateText(`Восстановить: глава ${copy.state.prestige.count+1} · ${copy.state.runs} смен · ${formatMoney(copy.state.cash)} ₽`);button.onclick=()=>{try{if(!store)return;restoreCopy(store,copy,expected);location.reload();}catch(e){message.textContent=translateText((e as Error).message);}};list.append(button);}
 app.querySelector<HTMLButtonElement>('[data-recovery-retry]')!.onclick=()=>location.reload();
 const exportButton=app.querySelector<HTMLButtonElement>('[data-recovery-export]')!;exportButton.disabled=!store;exportButton.onclick=()=>{try{if(!store)return;const entries:Record<string,string>={};for(let i=0;i<store.length;i++){const key=store.key(i);if(key===CITY_KEY||key?.startsWith(CITY_KEY+'-')){const value=store.getItem(key);if(value!==null)entries[key]=value;}}const url=URL.createObjectURL(new Blob([JSON.stringify({game:'dream-city',savedAt:new Date().toISOString(),entries},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='dream-city-save-backups.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){message.textContent=translateText('Не удалось выгрузить данные: '+(e as Error).message);}};
}
