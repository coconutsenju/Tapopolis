import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCity,SKILLS,chapterUnlocked,skillCost,prestigeNeed,decimal,startRun,finishRun,stats,transportReward,validCity} from '../src/city-core';
import {mapMultipliers,mapGoal} from '../src/city-map';
import {citySession,CITY_KEY} from '../src/city-storage';
import {garageStats} from '../src/city-garages';

test('prestige money stays below full-tree spend for the first ten chapters',()=>{
 for(let chapter=0;chapter<10;chapter++){
  const s=createCity();s.prestige.count=chapter;let budget=decimal(0);
  for(const n of SKILLS.filter(n=>chapterUnlocked(s,n)))for(let rank=0;rank<n.max;rank++){s.skills[n.id]=rank;budget=budget.plus(skillCost(s,n.id));}
  assert.ok(prestigeNeed(s).lt(budget.mul(.6)),`chapter ${chapter+1}: empty-tree grind`);
 }
 const s=createCity();s.prestige.count=1;
 assert.ok(prestigeNeed(s).lt(100000000),'second prestige must not demand billions');
});

test('later ranks and expansion sectors remain meaningful purchases, with the nine-ruble first upgrade',()=>{
 const s=createCity();assert.equal(skillCost(s,'power').toString(),'9');
 s.skills.power=1;assert.equal(skillCost(s,'power').toString(),'26');
 s.skills.power=2;assert.equal(skillCost(s,'power').toString(),'71');
 s.prestige.count=1;assert.ok(skillCost(s,'n0_0').gte(25000));
 s.prestige.count=2;assert.ok(skillCost(s,'n0_8').gte(200000));
 const late=skillCost(s,'masterPump');s.prestige.count=7;assert.ok(skillCost(s,'masterPump').gt(late));
});

test('district and garage payouts share a soft ceiling after level eleven',()=>{
 assert.equal(mapMultipliers(2).pay,1.23);
 for(let level=2;level<=40;level++){const a=mapMultipliers(level-1),b=mapMultipliers(level);assert.ok(b.pay>a.pay);assert.ok(b.hp>a.hp);assert.ok(b.pay/b.hp>a.pay/a.hp);}
 assert.ok(mapMultipliers(40).pay<25);
 assert.ok(mapMultipliers(40,0,true).pay>3000);
 const s=createCity();s.skills.gPark=1;s.garages.slots[0]='city';for(let i=1;i<40;i++)s.mapExperience[0]+=mapGoal(i);
 assert.ok(decimal(garageStats(s).rate).lt(25));
});

test('economy migration backs up cash, skills and active work, finishes old prices, then switches the next shift',()=>{
 const old=createCity();old.cash='10000000';old.campaignEarned='10000000';old.skills.masterPump=2;old.logistics.peakLevel=20;old.logistics.districtPeaks[0]=20;old.logistics.doctrine='area';for(let i=1;i<20;i++)old.mapExperience[0]+=mapGoal(i);startRun(old,0,15);
 delete old.economyVersion;delete old.run!.economyVersion;old.run!.earned='123';
 const raw=JSON.stringify(old),data=new Map([[CITY_KEY,raw]]),disk={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
 const session=citySession(disk),s=session.state;assert.equal(data.get(CITY_KEY+'-economy-v1-backup'),raw);assert.equal(s.cash,old.cash);assert.equal(s.skills.masterPump,2);assert.deepEqual(s.run,old.run);assert.equal(s.economyVersion,2);assert.equal(stats(s).power,(1+1)*.85);
 const originalPayout=transportReward(s,0,s.run!);finishRun(s);startRun(s,0,15);assert.ok(transportReward(s,0,s.run!).lt(originalPayout));assert.equal(stats(s).power,2*1.05);
 assert.ok(validCity(s));assert.deepEqual(citySession(disk).state,session.state);
});

test('a failed economy migration preserves the old save and cannot publish offline income twice',()=>{
 const old=createCity();delete old.economyVersion;old.skills.gPark=1;old.garages.slots[0]='city';old.garages.lastAt=Date.now()-10000;
 const raw=JSON.stringify(old),data=new Map([[CITY_KEY,raw]]);let fail=true;
 const disk={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{if(fail)throw Error('quota');data.set(k,v);}};
 assert.throws(()=>citySession(disk));assert.equal(data.get(CITY_KEY),raw);fail=false;
 const migrated=citySession(disk).state;assert.ok(decimal(migrated.cash).gt(0));const cash=migrated.cash;assert.equal(citySession(disk).state.cash,cash);assert.equal(data.get(CITY_KEY+'-economy-v1-backup'),raw);
});
