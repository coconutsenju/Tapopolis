import {prestigeMeter} from './city-prestige';
import {formatMoney,chapterUnlockText,type CityState} from './city-core';
import {icon} from './city-icons';
export function prestigeBadge(s:CityState){const m=prestigeMeter(s);return `<span class="prestige-ring" style="--progress:${m.progress*360}deg"><span>${s.prestige.count}</span></span><span class="prestige-badge-label" title="${chapterUnlockText(s.prestige.count)}"><b>Престиж</b><small>${m.gain?'Готов · +'+m.gain:m.completed+' / 3 целей · +'+m.forecast+' черт.'}</small></span>`;}
export function prestigeBanner(s:CityState){const m=prestigeMeter(s);return `<div class="franchise-emblem">${icon(3)}<b>${String(s.prestige.count).padStart(2,'0')}</b><span>ЗАВЕРШЁННЫХ ГЛАВ</span></div><div class="franchise-growth"><span class="eyebrow">ФРАНШИЗА / ГЛАВА ${s.prestige.count+1}</span><h2>${m.gain?'Город готов к новой главе':'Твой следующий большой шаг'}</h2><p>Каждый престиж навсегда усиливает клики, бригады и базовую оплату на 8%. Бонусы складываются. За главу можно получить до 24 чертежей для постоянных улучшений.</p><p class="franchise-unlock">${chapterUnlockText(s.prestige.count)}</p><div class="franchise-metrics"><span><small>Бонус франшизы</small><b>+${m.bonus}%</b></span><span><small>Чертежей накоплено</small><b>${formatMoney(s.prestige.total)}</b></span><span><small>Следующая награда</small><b>+${m.forecast}</b></span></div></div><div class="franchise-orbit" style="--progress:${m.progress*360}deg"><b>${m.completed}<small>/3</small></b><span>${m.gain?'ПРЕСТИЖ ГОТОВ':'ЦЕЛИ ВЫПОЛНЕНЫ'}</span></div>`;}



