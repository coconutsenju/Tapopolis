import {createRequire} from 'node:module';import fs from 'node:fs';import assert from 'node:assert/strict';
import {createCity,startRun,DISTRICTS,TRANSPORT,type CityState} from '../src/city-core';
import {transportPosition} from '../src/city-motion';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'chrome',headless:true}),base=process.env.CITY_TEST_URL||'http://127.0.0.1:5180/',key='dream-city-runs-v1',report:any[]=[];
try{
 for(const [width,height,district,mixedAir] of [[1236,892,0],[1236,892,1],[1236,892,2],[1236,892,3],[1236,892,4],[1236,892,5],[390,844,4],[360,740,5],[390,844,1],[360,740,0],[1236,892,3,1]]){
  const s=createCity();s.campaignEarned='900000';s.skills.capacity=3;s.skills.fleet=3;s.prestige.perks.pCapacity=3;s.prestige.perks.pFleet=3;startRun(s,district,72);
  if(mixedAir){s.run!.targets=[6,12].map((type,i)=>({id:i+1,type,...transportPosition(type,0,i?325:100,0,3),offset:i?325:100,variant:0,bornAt:0,hp:TRANSPORT[type].hp,maxHp:TRANSPORT[type].hp,expiresAt:20000,rare:false}));s.run!.nextTarget=3;s.run!.spawnAt=20000;}
  const context=await browser.newContext({viewport:{width,height}});await context.addInitScript(({key,s}:any)=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s));},{key,s});
  await context.addInitScript(()=>{
   (window as any).__name=(value:any)=>value;
   const probe=(window as any).__traffic={frames:0,collisions:0,oncoming:0,last:[] as any[],seen:[] as number[]},proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect,draw=proto.drawImage;
   const intersects=(a:any,b:any)=>{for(const poly of [a,b])for(let i=0;i<4;i++){const p=poly[i],q=poly[(i+1)%4],axis={x:-(q.y-p.y),y:q.x-p.x},aa=a.map((p:any)=>p.x*axis.x+p.y*axis.y),bb=b.map((p:any)=>p.x*axis.x+p.y*axis.y);if(Math.max(...aa)<=Math.min(...bb)+.001||Math.max(...bb)<=Math.min(...aa)+.001)return false;}return true;};
   proto.clearRect=function(...args:any[]){probe.last=[];probe.frames++;return clear.apply(this,args as any);};
   proto.drawImage=function(...args:any[]){const im=args[0],url=im?.src??'';if(args.length===9&&/transport-sprites|transport-expansion|transport-regions|bus-proportional|truck-proportional|plane\.png/.test(url)){const m=this.getTransform(),[x,y,w,h]=args.slice(5),points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,b])=>({x:m.a*a+m.c*b+m.e,y:m.b*a+m.d*b+m.f}));for(const prev of probe.last)if(intersects(points,prev.points))probe.collisions++;const type=/transport-regions/.test(url)?(args[2]<512?(args[1]<545?13:args[1]<930?14:15):(args[1]<570?16:args[1]<1070?17:18)):/transport-expansion/.test(url)?(args[2]<512?(args[1]<512?7:args[1]<1024?8:9):(args[1]<512?10:args[1]<1024?11:12)):/bus-proportional/.test(url)?3:/truck-proportional/.test(url)?4:/plane\.png/.test(url)?6:args[2]>600?5:args[1]<100?0:args[1]<900?1:2;if((type<5||(type>=7&&type<=10))&&m.a<-.001&&Math.abs(m.b)<.001)probe.oncoming++;if(!probe.seen.includes(type))probe.seen.push(type);probe.last.push({points,type,x:m.e,y:m.f,angle:Math.atan2(m.b,m.a)});}return draw.apply(this,args as any);};
  });
  const page=await context.newPage(),errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));await page.clock.install();await page.goto(base);await page.waitForFunction(()=>!(document.getElementById('start-run') as HTMLButtonElement)?.disabled);await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
  for(let i=0;i<3;i++){await page.clock.runFor(1000);await page.screenshot({path:`verification/traffic-${district}-${width}${mixedAir?'-mixed-air':''}-${i}.png`});}
  const probe=await page.evaluate(()=>(window as any).__traffic);console.log({district,width,frames:probe.frames,collisions:probe.collisions,oncoming:probe.oncoming,types:probe.seen,errors});assert.ok(probe.frames>100);assert.ok(probe.seen.some((type:number)=>type>=7));assert.equal(probe.collisions,0);assert.equal(probe.oncoming,0);assert.deepEqual(errors,[]);report.push({viewport:[width,height],district,mixedAir:!!mixedAir,frames:probe.frames,types:probe.seen,collisions:0,oncoming:0,errors});await context.close();
 }
 assert.deepEqual([...new Set(report.flatMap(n=>n.types))].sort((a:number,b:number)=>a-b),TRANSPORT.map((_,i)=>i));fs.writeFileSync('verification/traffic-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}



