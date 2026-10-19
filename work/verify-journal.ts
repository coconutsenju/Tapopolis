import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCity,journalReward,formatMoney,TRANSPORT,SKILLS} from '../src/city-core';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
const results:any[]=[];
try{for(const width of [1236,360]){
 const fixture=createCity();fixture.campaignEarned='1000000';fixture.district=1;fixture.mapExperience[1]=200;fixture.skills.profit=2;fixture.mastery.car=180;
 const ctx=await browser.newContext({viewport:{width,height:892}});
 await ctx.addInitScript(f=>localStorage.setItem('dream-city-runs-v1',JSON.stringify(f)),fixture);
 const page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5180/');await page.locator('nav [data-view="journal"]').click();
 const cards=page.locator('.transport-card');assert.equal(await cards.count(),TRANSPORT.length);
 for(let i=0;i<TRANSPORT.length;i++){
  assert.equal((await cards.nth(i).locator('.transport-income>div:first-child b').textContent()).replace(/\s*₽$/,''),formatMoney(TRANSPORT[i].reward));
  assert.equal((await cards.nth(i).locator('.current-income b').textContent()).replace(/\s*₽$/,''),formatMoney(journalReward(fixture,i).amount));
 }
 const measurements=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,description:parseFloat(getComputedStyle(document.querySelector('.transport-card p')!).fontSize),income:parseFloat(getComputedStyle(document.querySelector('.current-income b')!).fontSize),label:parseFloat(getComputedStyle(document.querySelector('.transport-income span')!).fontSize)}));
 assert.equal(measurements.overflow,false);assert.ok(measurements.description>=15);assert.ok(measurements.income>=22);assert.ok(measurements.label>=13);assert.deepEqual(errors,[]);
 await page.screenshot({path:`verification/journal-income-${width}.png`,fullPage:width===1236});results.push({width,...measurements,cards:TRANSPORT.length,errors});await ctx.close();
}fs.writeFileSync('verification/journal-income-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}finally{await browser.close();}
