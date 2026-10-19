import {createRequire} from 'node:module';
import fs from 'node:fs';
import {visibleVehicle} from '../src/city-traffic';
import {DISTRICTS,SKILLS,canBuySkill,skillCost,type CityState} from '../src/city-core';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
const key='dream-city-runs-v1';
async function play(width:number,runs:number,interval:number){
 const context=await browser.newContext({viewport:{width,height:892}}),page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',(e:Error)=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5180/');await page.waitForFunction(()=>!(document.getElementById('start-run') as HTMLButtonElement)?.disabled);
 const read=():Promise<CityState>=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);
 const shifts:any[]=[];await page.screenshot({path:`verification/review-start-${width}.png`});
 for(let run=1;run<=runs;run++){
  await page.locator('#start-run').click();let attempts=0;
  while(true){
   const s=await read();if(!s.run)break;
   const t=s.run.targets.filter(t=>visibleVehicle(t,DISTRICTS[s.run!.district].scale)).sort((a,b)=>a.hp-b.hp)[0];
   if(t){
    if(await page.locator('.map-controls').isVisible())await page.locator(`[data-focus="${t.x<360?220:t.x>640?780:500}"]`).click();
    const box=await page.locator('#city-canvas').boundingBox(),data=await page.locator('#city-canvas').evaluate((c:HTMLCanvasElement)=>c.dataset);
    const x=box.x+Number(data.offsetX)+(t.x+(attempts%3-1)*12)*Number(data.scale),y=box.y+Number(data.offsetY)+t.y*Number(data.scale);
    if(x>=box.x&&x<=box.x+box.width&&y>=box.y&&y<=box.y+box.height){await page.mouse.click(x,y);attempts++;}
   }
   if(run===3&&attempts===8)await page.screenshot({path:`verification/review-action-${width}.png`});
   await page.waitForTimeout(interval);
  }
  const ended=await read(),row:any={run,...ended.summary,cash:ended.cash};
  await page.locator('#result-tree').click();await page.waitForTimeout(1200);
  const purchases:string[]=[];
  for(let buy=0;buy<2;buy++){
   const s=await read(),priority=['power','auto','radius'];
   const n=SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>{const score=(n:typeof a)=>skillCost(s,n.id).toNumber()/(priority.includes(n.effect)?3:1);return score(a)-score(b);})[0];
   if(!n)break;
   await page.locator('#skill-tree [data-tree-search]').fill(n.name);
   await page.locator(`#skill-tree [data-buy="${n.id}"]`).click();purchases.push(n.name);
   await page.waitForTimeout(500);
  }
  row.purchases=purchases;row.learned=Object.values((await read()).skills).filter(n=>n>0).length;shifts.push(row);
  if(run===runs){await page.locator('#skill-tree [data-zoom="fit"]').click();await page.screenshot({path:`verification/review-tree-${width}.png`});}
  await page.locator('#skill-tree .tree-exit').click();
 }
 const s=await read();await page.screenshot({path:`verification/review-end-${width}.png`,fullPage:true});await context.close();
 return {width,interval,shifts,errors,earned:s.campaignEarned,activeSeconds:s.campaignTime/1000};
}
try{const results=await Promise.all([play(1236,6,650),play(360,3,750)]);fs.writeFileSync('verification/review-playtest.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}finally{await browser.close();}
