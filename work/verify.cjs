const {chromium}=require('C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const base=process.env.DREAM_CITY_URL||'http://127.0.0.1:5180/legacy.html';
const key='dream-city-prototype-v1';
fs.mkdirSync('verification',{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true}),report=[];
 try{
  for(const [width,height] of [[1280,900],[390,844],[360,740],[844,390]]){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await page.goto(base);await page.waitForSelector('#scene');
   for(const style of ['glossy','realistic','cartoon']){
    await page.locator('.bottom-nav [data-view="art"]').click();
    await page.locator(`button[data-style="${style}"]`).click();
    await page.waitForFunction(style=>document.documentElement.dataset.style===style,style);
    await page.locator('.bottom-nav [data-view="work"]').click();
    await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));});
    await page.screenshot({path:`verification/work-${style}-${width}.png`});
    const overflow=await page.evaluate(()=>({width:document.documentElement.scrollWidth>innerWidth,height:document.documentElement.scrollHeight>innerHeight}));
    assert.deepEqual(overflow,{width:false,height:false});
   }
   for(let n=0;n<20;n++)await page.locator('#work-button').click();
   let s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(s.clicks,20);assert.equal(s.orders,2);assert.equal(s.cash,'150');
   if(await page.locator('#tool-buy').isVisible())await page.locator('#tool-buy').click();else{await page.locator('.bottom-nav [data-view="business"]').click();await page.locator('[data-tool-buy]').click();await page.locator('.bottom-nav [data-view="work"]').click();}
   assert.equal((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).tool,1);
   s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);const before={cash:s.cash,owned:s.owned,levels:s.levels};
   await page.locator('.bottom-nav [data-view="art"]').click();await page.locator('button[data-style="glossy"]').click();await page.locator('button[data-style="realistic"]').click();await page.locator('.bottom-nav [data-view="work"]').click();
   s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual({cash:s.cash,owned:s.owned,levels:s.levels},before);
   await page.reload();await page.waitForSelector('#scene');assert.equal(await page.locator('html').getAttribute('data-style'),'realistic');
   s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(s.clicks,20);
   await page.locator('.bottom-nav [data-view="art"]').click();assert.equal(await page.locator('.art-card').count(),3);await page.screenshot({path:`verification/art-${width}.png`});
   await page.locator('[data-art="cartoon"]').click();await page.waitForSelector('dialog[open] .full-art');assert.ok(await page.locator('.full-art').evaluate(i=>i.complete&&i.naturalWidth>0));await page.locator('.dialog-close').click();
   await page.locator('[data-preview="cartoon"]').click();assert.equal(await page.locator('#work-view').isVisible(),true);
   await page.locator('.bottom-nav [data-view="business"]').click();assert.equal(await page.locator('#business-full .business-row').count(),3);
   await page.locator('.bottom-nav [data-view="collection"]').click();assert.equal(await page.locator('.collection-card').count(),3);
   assert.deepEqual(errors,[]);report.push({viewport:[width,height],styles:3,clicks:20,reload:true,art:true,errors});await context.close();
  }
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  await context.addInitScript(k=>{if(!localStorage.getItem(k)){localStorage.setItem(k,JSON.stringify({version:1,revision:0,cash:'500000',earned:'500000',clicks:0,orders:0,tool:0,levels:[0,0,0],owned:[],selected:'car',style:'glossy',lastAt:Date.now(),offline:null}));}},key);
  const page=await context.newPage();await page.goto(base);await page.locator('#business-list [data-business="0"]').click();await page.locator('#work-view [data-quantity="10"]').click();await page.locator('#business-list [data-business="0"]').click();
  await page.locator('.bottom-nav [data-view="collection"]').click();await page.locator('[data-collect="car"]').click();await page.locator('[data-collect="villa"]').click();let s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(s.levels[0],11);assert.deepEqual(s.owned,['car','villa']);
  await page.locator('.bottom-nav [data-view="art"]').click();await page.locator('button[data-style="cartoon"]').click();await page.locator('.bottom-nav [data-view="work"]').click();await page.reload();await page.waitForSelector('#scene');s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(s.owned,['car','villa']);assert.equal(s.levels[0],11);
  const before=Number(s.cash);await page.waitForTimeout(1250);s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.ok(Number(s.cash)>before);
  report.push({purchases:true,passive:true,collectionPreserved:true});await context.close();
  fs.writeFileSync('verification/browser-results.json',JSON.stringify(report,null,2));process.stdout.write(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
