import fs from 'node:fs';
import {simulate} from './simulate-three-builds';
import {createCity} from '../src/city-core';
const {state,purchases,bursts,...report}=simulate('precision',2,true,createCity(),10*60000);
fs.writeFileSync('verification/review-rebalanced-midgame.json',JSON.stringify({report,state},null,2));
const html=`<!doctype html><html lang="ru"><meta charset="UTF-8"><title>Проверка игры</title><div id="app"><button id="mid">Профиль после 10 минут модели</button></div><script type="module">import data from '/verification/review-rebalanced-midgame.json';import {CITY_KEY} from '/src/city-storage.ts';document.getElementById('mid').onclick=async()=>{if(location.port!=='5188')throw Error('QA only');localStorage.setItem(CITY_KEY,JSON.stringify(data.state));await import('/src/city-main.ts');};</script></html>`;
fs.writeFileSync('work/review-rebalanced.html',html);
console.log(JSON.stringify(report));
