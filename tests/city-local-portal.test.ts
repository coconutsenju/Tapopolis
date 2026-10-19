import {test} from 'node:test';import assert from 'node:assert/strict';
import {CityPlatform,type PortalSDK} from '../src/city-platform';
import {setLanguage,translateText,translateMarkup} from '../src/city-i18n';
test('mobile fullscreen uses SDK, skips desktop/already-fullscreen, and tolerates failures',async()=>{
 let calls=0;const sdk={features:{LoadingAPI:{ready(){}}},on(){},deviceInfo:{type:'desktop'},screen:{fullscreen:{status:'off',request:async()=>{calls++;}}}} as unknown as PortalSDK;
 const platform=new CityPlatform(()=>{});platform.attach(sdk);platform.mobileFullscreen();assert.equal(calls,0);
 sdk.deviceInfo!.type='mobile';platform.mobileFullscreen();assert.equal(calls,1);sdk.screen!.fullscreen.status='on';platform.mobileFullscreen();assert.equal(calls,1);
 sdk.screen!.fullscreen.status='off';sdk.screen!.fullscreen.request=()=>Promise.reject(Error('not permitted'));assert.doesNotThrow(()=>platform.mobileFullscreen());await Promise.resolve();
 sdk.screen!.fullscreen.request=()=>{throw Error('unsupported');};assert.doesNotThrow(()=>platform.mobileFullscreen());
});
test('English controls and numeric-only displays are fully localized without changing data attributes',()=>{
 setLanguage('en');for(const text of ['Вернуться в город','Вид дерева','Направление дерева','Поиск улучшения','Показать всё дерево','Уменьшить','Увеличить','Закрыть','Опыт района','Обучение и правила'])assert.ok(!/[А-Яа-яЁё]/.test(translateText(text)),text);
 assert.equal(translateText('107,47 ₽'),'107.47 ₽');assert.equal(translateText('12,400'),'12,400');assert.equal(translateText('10 секунд'),'10 seconds');
 assert.ok(translateText('Нажми «Улучшить» у силы клика. Первый ранг стоит 9 ₽ и повышает работу за попадание с 1 до 1,5. Покупка действует со следующей смены.').includes('from 1 to 1.5'));
 assert.equal(translateMarkup('<button data-price="107,47" aria-label="Закрыть">107,47 ₽</button>'),'<button data-price="107,47" aria-label="Close">107.47 ₽</button>');setLanguage('ru');
});
