const {chromium}=require('C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
async function waitBackgrounds(page){await page.evaluate(async()=>{const urls=[...document.querySelectorAll('.scene-art,.asset-panel')].filter(el=>el.getClientRects().length).map(el=>getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1]).filter(Boolean);await Promise.all([...new Set(urls)].map(url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>i.decode().then(resolve,reject);i.onerror=()=>reject(Error(`Background failed: ${url}`));i.src=url;})));});}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const context=await browser.newContext({viewport:{width:1280,height:900}});
 await context.addInitScript(()=>{const key='dream-city-prototype-v1';if(!localStorage.getItem(key)){const now=Date.now();localStorage.setItem(key,JSON.stringify({version:1,revision:9,cash:'17000',earned:'40000',clicks:30,orders:3,tool:2,levels:[0,0,0],owned:['car'],selected:'car',style:'cartoon',lastAt:now,offline:null}));}});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto('http://127.0.0.1:5181/legacy.html');await page.waitForSelector('#scene');
 let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('dream-city-prototype-v1')));
 assert.equal(state.style,'realistic');assert.equal(state.cash,'17000');assert.equal(state.earned,'40000');assert.equal(state.tool,2);assert.equal(state.clicks,30);assert.deepEqual(state.owned,['car']);
 assert.equal(await page.locator('.header-wallet [data-cash]').textContent(),await page.locator('#cash').textContent());
 for(const path of ['art/realistic-scene.png','art/realistic-collection.png']){const response=await page.request.get(`http://127.0.0.1:5181/${path}`);assert.equal(response.status(),200);assert.ok((await response.body()).length>100000);}
 await page.locator('.bottom-nav [data-view="collection"]').click();assert.equal(await page.locator('[data-collect="car"]').isDisabled(),true);await waitBackgrounds(page);await page.screenshot({path:'verification/redesign-collection-1280.png'});
 await page.locator('.bottom-nav [data-view="work"]').click();await waitBackgrounds(page);await page.screenshot({path:'verification/redesign-desktop.png'});
 await page.reload();state=await page.evaluate(()=>JSON.parse(localStorage.getItem('dream-city-prototype-v1')));assert.equal(state.cash,'17000');assert.deepEqual(state.owned,['car']);
 await page.setViewportSize({width:844,height:390});await waitBackgrounds(page);await page.screenshot({path:'verification/redesign-landscape.png'});
 const viewport=await page.locator('#work-button').boundingBox();assert.ok(viewport&&viewport.y>=0&&viewport.y+viewport.height<=390);await page.locator('#work-button').click();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'verification/redesign-mobile.png'});assert.deepEqual(errors,[]);
 fs.writeFileSync('verification/redesign-results.json',JSON.stringify({production:true,adoptsSelectedStyle:true,retainsExistingProgress:true,sharedWallet:true,images:true,landscapeActionVisible:true,errors},null,2));console.log('Redesign: production assets, default photo direction, existing progress, shared wallets and landscape action pass.');await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
