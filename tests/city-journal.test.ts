import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCity,startRun,clickArea,finishRun,journalReward,transportReward,TRANSPORT,SKILLS,decimal} from '../src/city-core';
test('journal payout uses the same calculation as completed jobs with map, mastery and chapter bonuses',()=>{
 for(const district of [0,1,3,4,5]){
  const s=createCity();s.campaignEarned='1e12';s.prestige.count=2;s.mapExperience[district]=200;
  for(const n of SKILLS.filter(n=>['profit','mastery','firstPay','levelPay','districtPay','dividend','network'].includes(n.effect)))s.skills[n.id]=1;
  assert.ok(startRun(s,district,1));const r=s.run!,type=r.targets.find(t=>!t.waiting)!.type;
  s.mastery[TRANSPORT[type].id]=180;
  r.targets=[{id:1,type,x:500,y:300,angle:0,bornAt:0,offset:500,variant:0,hp:.01,maxHp:1,rare:false,expiresAt:20000}];r.nextTarget=2;
  const preview=journalReward(s,type);
  assert.equal(preview.district,district);assert.equal(preview.level,r.mapLevel);
  assert.ok(decimal(preview.amount).gt(TRANSPORT[type].reward));
  assert.equal(clickArea(s,500,300).earned,preview.amount);
  finishRun(s);
 }
});
test('every model has a valid map quote; conditional rewards stay distinct from ordinary payout',()=>{
 const s=createCity();
 TRANSPORT.forEach((t,type)=>{const quote=journalReward(s,type);assert.ok(decimal(quote.amount).gte(t.reward));assert.equal(quote.level,1);});
 assert.equal(journalReward(s,0).amount,String(TRANSPORT[0].reward));
 const r={district:3,mapLevel:1,served:0,hits:0,elapsed:0,limit:10000};
 for(const effect of ['precisionPay','autoPay','multiPay','rarePay'])s.skills[SKILLS.find(n=>n.effect===effect)!.id]=1;
 assert.equal(journalReward(s,0).amount,String(TRANSPORT[0].reward));
 for(const bonus of [{precise:true},{automatic:true},{multi:true},{rare:true}])assert.ok(transportReward(s,6,r,bonus).gt(journalReward(s,6).amount));
});
