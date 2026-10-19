import './luxury.css';
import {businesses,collection,balance,businessCost,buyBusiness,buyCollection,buyTool,click,clickValue,fmt,income,money,toolCost,type Style} from './economy';
import {session,KEY} from './storage';

const styles:{id:Style;name:string;short:string;description:string;number:string}[]=[
 {id:'glossy',name:'Глянцевый 3D',short:'Глянцевый 3D',description:'Объёмные формы, мягкий свет и блестящие материалы.',number:'01'},
 {id:'realistic',name:'Фотореализм',short:'Фотореализм',description:'Реальные материалы, солнечный свет и атмосфера роскоши.',number:'02'},
 {id:'cartoon',name:'Мультфильм',short:'Мультфильм',description:'Рисованные контуры, яркие краски и выразительные силуэты.',number:'03'}
];
// Custom-property background URLs resolve against the consuming stylesheet.
// Resolve from the document explicitly so production /assets/ does not shift them.
const assetUrl=(filename:string)=>new URL(`${import.meta.env.BASE_URL}art/${filename}`,document.baseURI).href;
const paths=Object.fromEntries(styles.map(s=>[s.id,assetUrl(`${s.id}.png`)])) as Record<Style,string>;
const cinematicScene=assetUrl('realistic-scene.png');
const photographicCollection=assetUrl('realistic-collection.png');
const icons:Record<string,string>={
 sparkle:'<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/>',
 work:'<path d="M4 9h16v11H4zM9 9V5h6v4M4 13h16M10 13v3h4v-3"/>',
 wash:'<path d="m5 12 2-6h10l2 6M4 12h16v7H4zM7 15h2m6 0h2M7 19v2m10-2v2M4 2v3m16-3v3"/>',
 coffee:'<path d="M4 8h12v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm12 2h2a3 3 0 0 1 0 6h-2M7 2v3m5-3v3"/>',
 service:'<path d="m3 21 9-9M14 3a6 6 0 0 0-6 8l5 5a6 6 0 0 0 8-6l-4 4-4-4 4-4-3-3Z"/>',
 garage:'<path d="m3 9 9-6 9 6v12H3V9Zm4 12V11h10v10M7 15h10m-10 3h10"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-4c-1-1 0-3 2-3h2a3 3 0 0 0 3-3 9 9 0 0 0-9-8Z"/><circle cx="7" cy="10" r="1"/><circle cx="11" cy="7" r="1"/><circle cx="16" cy="8" r="1"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 sound:'<path d="m4 9 5 0 5-4v14l-5-4H4V9Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18 6-6 6-12 0-18Z"/>'
};
function icon(id:string){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]||icons.sparkle}</svg>`;}
const app=document.querySelector<HTMLDivElement>('#app')!;
let store:ReturnType<typeof session>;
try{store=session(localStorage);}catch(e){app.innerHTML='<main class="fatal"><h1>Прогресс под защитой</h1><p id="error-message"></p><button id="reload">Повторить загрузку</button></main>';document.querySelector('#error-message')!.textContent=String((e as Error).message);document.querySelector('#reload')!.addEventListener('click',()=>location.reload());throw e;}
// Adopt the user's selected art direction once without touching gameplay progress.
try{if(localStorage.getItem('dream-city-art-direction')!=='realistic-v2'){store.transact(s=>s.style='realistic');localStorage.setItem('dream-city-art-direction','realistic-v2');}}catch{/* The save transaction keeps the existing state on failure. */}
let view='work',quantity:1|10|'max'=1,sound=false,audio:AudioContext|undefined;
const pauseReasons=new Set<string>();
let lastSavedAt=Date.now();
app.innerHTML=`<div class="app-shell">
 <header class="topbar"><a class="brand" href="${import.meta.env.BASE_URL}" aria-label="Город мечты, главная"><span class="brand-mark">${icon('sparkle')}</span><span>ГОРОД МЕЧТЫ<small>ОТ ПЕРВОГО РУБЛЯ ДО СВОЕЙ ИМПЕРИИ</small></span></a>
 <nav class="bottom-nav" aria-label="Разделы игры">${[['work','wash','Мой бизнес'],['business','work','Империя'],['collection','garage','Коллекция'],['art','palette','Арт-студия']].map(([id,ic,label])=>`<button data-view="${id}" aria-current="false">${icon(ic)}<span>${label}</span></button>`).join('')}</nav>
 <div class="header-wallet"><strong data-cash>0 ₽</strong><span data-rate>0 ₽/сек</span></div><button class="icon-button" id="sound" aria-label="Включить звук" aria-pressed="false">${icon('sound')}</button></header>
 <main class="main"><h1 class="sr-only" id="page-title">Твой первый бизнес</h1>
 <section id="work-view" class="view game-grid">
 <div class="play-column"><button class="scene" id="scene" aria-label="Помыть машину и заработать рубли"><span class="scene-art"></span><span class="scene-shade"></span><span class="scene-tag">${icon('globe')} ПРИМОРСК · ПЕРВЫЙ РАЙОН</span><span class="scene-caption"><span class="scene-overline">АВТОМОЙКА</span><strong>БЛЕСК<span class="title-dot">.</span></strong><span class="scene-hint">Большая жизнь начинается с малого.<br>Сделай свой первый бизнес лучшим в городе.</span></span><span class="scene-click"><span class="tap-ring">${icon('plus')}</span><span id="scene-value">5 ₽ за клик</span><small>НАЖИМАЙ НА МАШИНУ</small></span></button>
 <div class="order-box"><span class="order-icon">${icon('wash')}</span><div class="order-info"><div class="order-heading"><strong>Сияющий кузов</strong><span id="order-step">0 / 10</span></div><div class="progress"><span id="order-progress"></span></div><small id="order-help">Бонус за выполненный заказ</small></div><button id="work-button" class="primary">Выполнить заказ ${icon('arrow')}</button></div>
 <div class="dream-deck"><div class="dreams-heading"><h2>ТВОЯ СЛЕДУЮЩАЯ ЦЕЛЬ</h2><button class="text-button" data-view="collection">Все мечты ${icon('arrow')}</button></div><div class="dream-strip">${collection.map((c,i)=>`<button class="dream-tile" data-detail="${c.id}"><span class="dream-index">0${i+1}</span><span class="asset-panel" data-panel="${c.panel}"></span><span class="dream-text"><strong>${c.name}</strong><small>${fmt(c.price)} ₽</small></span><span class="dream-status" data-owned="${c.id}">${icon('lock')}</span></button>`).join('')}</div></div></div>
 <aside class="business-panel"><div class="wallet"><div class="capital-label"><span class="live-dot"></span> ТВОЙ КАПИТАЛ</div><strong id="cash">0 ₽</strong><div class="passive-line"><span>Пассивный доход</span><strong id="rate">0 ₽/сек</strong></div><div class="capital-line"></div></div>
 <div class="panel-heading"><span class="eyebrow">01 / РАЗВИТИЕ</span><h2>На уровень выше.</h2></div><div class="tool-card"><div class="tool-icon">${icon('sparkle')}</div><div><strong>Профессиональная мойка</strong><small id="tool-level">Инструмент · уровень 1</small></div><p>Каждый клик — больше дохода.</p><button id="tool-buy" class="buy-button"><span>Улучшить ${icon('arrow')}</span><strong id="tool-price">100 ₽</strong></button></div>
 <div class="business-list-heading"><h3>АКТИВЫ</h3><div class="quantity" role="group" aria-label="Количество уровней"><button data-quantity="1" aria-pressed="true">×1</button><button data-quantity="10" aria-pressed="false">×10</button><button data-quantity="max" aria-pressed="false">Макс.</button></div></div><div id="business-list"></div><div class="tip">${icon('work')}<p>Твоя империя работает,<br>даже когда ты отдыхаешь.</p></div></aside>
 </section>
 <section id="business-view" class="view standalone" hidden><div class="section-card"><span class="eyebrow">АВТОМАТИЗАЦИЯ</span><h2>Твой капитал работает</h2><p>Улучшай предприятия и получай постоянный доход. На уровнях 25, 50, 100 и 200 доход предприятия удваивается.</p><div class="tool-card"><div class="tool-icon">${icon('sparkle')}</div><div><strong>Профессиональная мойка</strong><small data-tool-level>Инструмент · уровень 1</small></div><p>Больше рублей с каждого клика.</p><button data-tool-buy class="buy-button"><span>Улучшить инструмент</span><strong data-tool-price>100 ₽</strong></button></div><div class="business-list-heading"><h3>Твои предприятия</h3><div class="quantity" role="group" aria-label="Количество уровней"><button data-quantity="1" aria-pressed="true">×1</button><button data-quantity="10" aria-pressed="false">×10</button><button data-quantity="max" aria-pressed="false">Макс.</button></div></div><div id="business-full"></div></div></section>
 <section id="collection-view" class="view" hidden><div class="collection-intro"><h2>Мечты обретают форму</h2><p>Каждый предмет сохраняется и добавляет +5% к пассивному доходу.</p></div><div class="collection-grid">${collection.map(c=>`<article class="collection-card"><div class="asset-panel large" data-panel="${c.panel}"></div><div class="collection-body"><span class="eyebrow">${c.id==='car'?'ГАРАЖ':c.id==='villa'?'НЕДВИЖИМОСТЬ':'ПРИЧАЛ'}</span><h2>${c.name}</h2><p>${c.subtitle}</p><button class="buy-button" data-collect="${c.id}"><span>В коллекцию</span><strong>${fmt(c.price)} ₽</strong></button></div></article>`).join('')}</div></section>
 <section id="art-view" class="view" hidden><div class="collection-intro"><span class="eyebrow">ВЫБРАННОЕ НАПРАВЛЕНИЕ · ФОТОРЕАЛИЗМ</span><h2>В деталях — характер.</h2><p>Исходные арт-наборы сохранены для сравнения. Новый игровой экран построен вокруг фотореалистичной сцены.</p><div class="style-tabs" role="group" aria-label="Стиль рисовки">${styles.map(s=>`<button data-style="${s.id}" aria-pressed="false">${s.short}</button>`).join('')}</div></div><div class="art-grid">${styles.map(s=>`<article class="art-card"><button data-art="${s.id}" class="art-image" aria-label="Открыть арт-лист ${s.name}"><img src="${paths[s.id]}" alt="${s.name}: сцена автомойки, яхта, особняк, деньги и спорткар"></button><div class="art-card-body"><span class="eyebrow">НАПРАВЛЕНИЕ ${s.number}</span><h2>${s.name}</h2><p>${s.description}</p><button class="secondary" data-preview="${s.id}">Посмотреть в игре ${icon('arrow')}</button><a class="download" href="${paths[s.id]}" download="dream-city-${s.id}.png">Скачать арт-лист</a></div></article>`).join('')}</div></section>
 </main><footer class="status-footer"><span><i></i> ПРИМОРСК · НАЧАЛО ИСТОРИИ</span><span class="save-status" id="save-status">Прогресс сохраняется на этом устройстве</span><span>ГОРОД МЕЧТЫ / 2026</span></footer></div>
 <div id="toast" role="status" aria-live="polite"></div><dialog id="detail-dialog"><button class="dialog-close" aria-label="Закрыть">×</button><div id="detail-content"></div></dialog>`;

function el<T extends HTMLElement=HTMLElement>(id:string){return document.getElementById(id) as T;}
function businessMarkup(){return businesses.map((b,i)=>`<div class="business-row"><span class="business-icon">${icon(b.icon)}</span><div class="business-info"><strong>${b.name}</strong><small data-business-status="${i}"></small><span class="mini-description">${b.description}</span></div><button class="business-buy" data-business="${i}"><small>Открыть</small><strong>0 ₽</strong></button></div>`).join('');}
el('business-list').innerHTML=businessMarkup();el('business-full').innerHTML=businessMarkup();
const dialog=el<HTMLDialogElement>('detail-dialog');dialog.querySelector('button')!.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
let toastTimer:number;
function toast(message:string){el('toast').textContent=message;el('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>el('toast').classList.remove('visible'),3200);}
function render(){const s=store.state;document.documentElement.style.setProperty('--art',`url("${s.style==='realistic'?photographicCollection:paths[s.style]}")`);document.documentElement.style.setProperty('--scene',`url("${s.style==='realistic'?cinematicScene:paths[s.style]}")`);document.documentElement.dataset.style=s.style;
 el('cash').textContent=`${fmt(s.cash)} ₽`;el('rate').textContent=`${fmt(income(s))} ₽/сек`;el('scene-value').textContent=`${fmt(clickValue(s))} ₽ за клик`;el('order-step').textContent=`${s.clicks%balance.orderClicks} / ${balance.orderClicks}`;el('order-progress').style.width=`${s.clicks%balance.orderClicks/balance.orderClicks*100}%`;el('order-help').textContent=`Бонус за заказ: ${fmt(clickValue(s).mul(5))} ₽ · Выполнено: ${s.orders}`;
 document.querySelectorAll('[data-cash]').forEach(n=>n.textContent=el('cash').textContent);document.querySelectorAll('[data-rate]').forEach(n=>n.textContent=el('rate').textContent);
 el('tool-level').textContent=`Инструмент · уровень ${s.tool+1}`;el('tool-price').textContent=s.tool>=100?'Максимум':`${fmt(toolCost(s))} ₽`;el<HTMLButtonElement>('tool-buy').disabled=s.tool>=100||toolCost(s).gt(s.cash);
 document.querySelectorAll('[data-tool-level]').forEach(n=>n.textContent=el('tool-level').textContent);document.querySelectorAll('[data-tool-price]').forEach(n=>n.textContent=el('tool-price').textContent);document.querySelectorAll<HTMLButtonElement>('[data-tool-buy]').forEach(b=>b.disabled=el<HTMLButtonElement>('tool-buy').disabled);
 document.querySelectorAll<HTMLButtonElement>('button[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===s.style)));
 document.querySelectorAll<HTMLButtonElement>('[data-quantity]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quantity===String(quantity))));
 document.querySelectorAll('[data-business-status]').forEach(node=>{const i=Number((node as HTMLElement).dataset.businessStatus);node.textContent=`Уровень ${s.levels[i]} · ${fmt(income({...s,levels:s.levels.map((n,j)=>i===j?n:0)}))} ₽/сек`;});
 document.querySelectorAll<HTMLButtonElement>('[data-business]').forEach(b=>{const i=Number(b.dataset.business);const cost=businessCost(s,i,quantity===10?Math.min(10,1000-s.levels[i]):1);b.querySelector('small')!.textContent=s.levels[i]>=1000?'Максимум':s.levels[i]?quantity==='max'?'Купить максимум':`Улучшить ×${quantity}`:'Открыть';b.querySelector('strong')!.textContent=`${quantity==='max'?'от ':''}${fmt(cost)} ₽`;b.disabled=s.levels[i]>=1000||cost.gt(s.cash);});
 document.querySelectorAll<HTMLButtonElement>('[data-collect]').forEach(b=>{const c=collection.find(c=>c.id===b.dataset.collect)!;const owned=s.owned.includes(c.id);b.disabled=owned||moneyLess(s.cash,c.price);b.innerHTML=owned?`<span>${icon('check')} В коллекции</span>`:`<span>В коллекцию</span><strong>${fmt(c.price)} ₽</strong>`;});
 document.querySelectorAll<HTMLElement>('[data-owned]').forEach(b=>b.innerHTML=icon(s.owned.includes(b.dataset.owned!)?'check':'lock'));
 el('save-status').textContent=pauseReasons.size?'Игра на паузе':'Прогресс сохраняется на этом устройстве';
}
function moneyLess(a:string,b:number){return money(a).lt(b);}
function change<T>(fn:Parameters<typeof store.transact<T>>[0]){try{const result=store.transact(fn);lastSavedAt=Date.now();render();return result;}catch(e){toast((e as Error).message);el('save-status').textContent='Не удалось сохранить · обнови страницу';return undefined;}}
function showView(next:string){view=next;['work','business','collection','art'].forEach(v=>el(`${v}-view`).hidden=v!==view);const titles:Record<string,string>={work:'Маленький бизнес. Большая мечта.',business:'Строй свою империю.',collection:'Твоя коллекция красивой жизни.',art:'Найди стиль своей мечты.'};el('page-title').textContent=titles[view];document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-current',(b as HTMLElement).dataset.view===view?'page':'false'));el('work-view').closest('main')!.scrollTop=0;}
function tone(complete:boolean){if(!sound)return;try{audio??=new AudioContext();void audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(complete?660:420,audio.currentTime);g.gain.setValueAtTime(.04,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.15);}catch{}}
function work(){if(pauseReasons.size)return;const result=change(click);if(!result)return;tone(result.complete);if(result.complete)toast(`Заказ готов! Бонус +${fmt(result.amount.mul(5))} ₽`);const node=document.createElement('span');node.className='floating-money';node.textContent=`+${fmt(result.amount)} ₽`;el('scene').append(node);window.setTimeout(()=>node.remove(),800);}
el('scene').addEventListener('click',work);el('work-button').addEventListener('click',work);
el('tool-buy').addEventListener('click',()=>{if(change(buyTool))toast('Инструмент улучшен. Каждый клик приносит больше!');});
el('sound').addEventListener('click',()=>{sound=!sound;el('sound').setAttribute('aria-pressed',String(sound));el('sound').setAttribute('aria-label',sound?'Выключить звук':'Включить звук');tone(true);});
app.addEventListener('click',e=>{const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return;
 if(b.dataset.style){change(s=>s.style=b.dataset.style as Style);}
 if(b.hasAttribute('data-tool-buy')){if(change(buyTool))toast('Инструмент улучшен. Каждый клик приносит больше!');}
 if(b.dataset.view)showView(b.dataset.view);
 if(b.dataset.quantity){quantity=b.dataset.quantity==='max'?'max':Number(b.dataset.quantity) as 1|10;render();}
 if(b.dataset.business){const n=change(s=>buyBusiness(s,Number(b.dataset.business),quantity));if(n)toast(`Предприятие улучшено: +${n} ${n===1?'уровень':'уровней'}`);}
 if(b.dataset.collect){if(change(s=>buyCollection(s,b.dataset.collect!))){toast('Новая мечта в твоей коллекции!');dialog.close();}}
 if(b.dataset.preview){change(s=>s.style=b.dataset.preview as Style);showView('work');}
 if(b.dataset.art){const s=styles.find(s=>s.id===b.dataset.art)!;el('detail-content').innerHTML=`<span class="eyebrow">НАПРАВЛЕНИЕ ${s.number}</span><h2>${s.name}</h2><img class="full-art" src="${paths[s.id]}" alt="Полный арт-лист ${s.name}"><p>${s.description}</p><a class="download" href="${paths[s.id]}" download>Скачать оригинал PNG</a>`;dialog.showModal();}
 if(b.dataset.detail){const c=collection.find(c=>c.id===b.dataset.detail)!;el('detail-content').innerHTML=`<div class="asset-panel detail-asset" data-panel="${c.panel}"></div><h2>${c.name}</h2><p>${c.subtitle}. Постоянный бонус: +5% пассивного дохода.</p><button class="buy-button" data-collect="${c.id}"><span>В коллекцию</span><strong>${fmt(c.price)} ₽</strong></button>`;const button=dialog.querySelector<HTMLButtonElement>('[data-collect]')!;button.disabled=store.state.owned.includes(c.id)||moneyLess(store.state.cash,c.price);button.addEventListener('click',()=>{if(change(s=>buyCollection(s,c.id))){dialog.close();toast('Новая мечта в твоей коллекции!');}});dialog.showModal();}
});
function pause(reason:string,on:boolean){if(on){if(!pauseReasons.size){change(()=>{});void audio?.suspend();}pauseReasons.add(reason);}else{pauseReasons.delete(reason);if(!pauseReasons.size){try{const now=Date.now();store.transact(()=>{},now,(now-store.state.lastAt)>=60000);lastSavedAt=now;}catch(e){toast((e as Error).message);}}}render();}
document.addEventListener('visibilitychange',()=>pause('hidden',document.hidden));window.addEventListener('blur',()=>pause('blur',true));window.addEventListener('focus',()=>pause('blur',false));
window.addEventListener('pagehide',()=>{if(!pauseReasons.size)change(()=>{});});
window.addEventListener('storage',e=>{if(e.key===KEY){pauseReasons.add('other-tab');toast('Прогресс изменён в другой вкладке. Обнови страницу.');render();}});
window.setInterval(()=>{if(!pauseReasons.size&&Date.now()-lastSavedAt>=1000&&income(store.state).gt(0))change(()=>{});},250);
showView(['art','collection','business'].includes(location.hash.slice(1))?location.hash.slice(1):'work');render();if(store.state.offline&&Date.now()-Number(store.state.offline.id.split('-')[1])<3000)toast(`Пока тебя не было: +${fmt(store.state.offline.amount)} ₽`);
for(const path of [...Object.values(paths),cinematicScene,photographicCollection]){const image=new Image();image.src=path;}
