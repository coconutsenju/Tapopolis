import Decimal from 'decimal.js';
import {AD_BALANCE,createAds} from './city-ads-model';
import type {CityState} from './city-core';
import {effects,districtUnlocked} from './city-core';
import {mapDevelopment,mapEconomicLevel} from './city-map';
import {vehicleLevel} from './city-vehicle-unlocks';
export const GARAGE_BALANCE={slots:12,offlineHours:8,offlineFraction:.5,maxDiscount:.24} as const;
// Base return on investment is 6–10 minutes; parked cars never create district XP.
export const GARAGE_CARS=[
 {id:'city',type:0,district:0,cost:360,income:1,tier:0},
 {id:'taxi',type:1,district:0,cost:900,income:2,tier:0},
 {id:'delivery',type:2,district:0,cost:2400,income:4,tier:0},
 {id:'shuttle',type:10,district:1,cost:7200,income:12,tier:0},
 {id:'executive',type:8,district:1,cost:16000,income:28,tier:1},
 {id:'freight',type:4,district:1,cost:42000,income:70,tier:1},
 {id:'industrial',type:16,district:5,cost:160000,income:280,tier:1}
] as const;
export type GarageRole='rent'|'crew'|'heavy';
export interface Garages {rateVersion?:2;role?:GarageRole;version:1;lastAt:number;earned:string;slots:(string|null)[]}
export const createGarages=(lastAt=0):Garages=>({rateVersion:2,role:'rent',version:1,lastAt,earned:'0',slots:Array.from({length:GARAGE_BALANCE.slots},()=>null)});
export function validGarages(g:Garages){try{return !!g&&g.version===1&&(g.rateVersion===undefined||g.rateVersion===2)&&(g.role===undefined||['rent','crew','heavy'].includes(g.role))&&Number.isSafeInteger(g.lastAt)&&g.lastAt>=0&&typeof g.earned==='string'&&new Decimal(g.earned).isFinite()&&new Decimal(g.earned).gte(0)&&Array.isArray(g.slots)&&g.slots.length===GARAGE_BALANCE.slots&&g.slots.every(id=>id===null||GARAGE_CARS.some(c=>c.id===id));}catch{return false;}}
export function garageStats(s:CityState){const e=effects(s),open=!!e.garageOpen,capacity=open?Math.min(GARAGE_BALANCE.slots,2+(e.garageSlots??0)):0,occupied=s.garages.slots.filter(Boolean).length,distinct=new Set(s.garages.slots.filter(Boolean)).size;const multiplierDecimal=new Decimal(1).plus(e.garageIncome??0).mul(new Decimal(1).plus(new Decimal(Math.min(3,Math.max(0,distinct-1))).mul(e.garageDiversity??0))),multiplier=multiplierDecimal.toNumber();const base=s.garages.slots.reduce((sum,id)=>sum.plus(GARAGE_CARS.find(c=>c.id===id)?.income??0),new Decimal(0));const role=s.garages.role??'rent',level=Math.max(...s.mapExperience.map(x=>mapDevelopment(x).level)),ratingDecimal=new Decimal(1.23).pow(s.garages.rateVersion===2?(s.economyVersion===2?mapEconomicLevel(level):level-1):0),rating=ratingDecimal.toNumber(),chapter=new Decimal(1.14).pow(s.garages.rateVersion===2?s.prestige.count:0),duty=role==='rent'?1:.75,rateMultiplier=multiplierDecimal.mul(ratingDecimal).mul(chapter).mul(duty).toString();return {open,capacity,occupied,multiplier,role,level,rating,rateMultiplier,discount:Math.min(GARAGE_BALANCE.maxDiscount,e.garageDiscount??0),tier:e.garageTier??0,rate:base.mul(rateMultiplier).toString()};}
export function garageCarQuote(s:CityState,id:string){const car=GARAGE_CARS.find(c=>c.id===id);if(!car)return null;const g=garageStats(s),level=mapDevelopment(s.mapExperience[car.district]).level;const unlocked=districtUnlocked(s,car.district)&&level>=vehicleLevel(car.district,car.type)&&g.tier>=car.tier;const cost=new Decimal(car.cost).mul(1-g.discount).ceil().toString();return {car,cost,unlocked,level:vehicleLevel(car.district,car.type),income:new Decimal(car.income).mul(g.rateMultiplier).toString(),affordable:g.open&&unlocked&&new Decimal(s.cash).gte(cost)};}
// Settle the old fleet before changing cars or skills. Persist the clock and money
// together so reloads, failed writes and competing tabs cannot claim it twice.
export function settleGarages(s:CityState,now:number,offline=false){if(!Number.isSafeInteger(now)||now<0||now<=s.garages.lastAt)return '0';const previousAt=s.garages.lastAt,elapsed=previousAt===0?0:now-previousAt;s.garages.lastAt=now;const ms=offline?Math.min(elapsed,GARAGE_BALANCE.offlineHours*3600000):elapsed;const reward=new Decimal(garageStats(s).rate).mul(ms).div(1000).mul(offline?GARAGE_BALANCE.offlineFraction:1);if(reward.lte(0))return '0';for(const key of ['cash','campaignEarned','lifetimeEarned'] as const)s[key]=new Decimal(s[key]).plus(reward).toString();s.garages.earned=new Decimal(s.garages.earned).plus(reward).toString();if(offline&&elapsed>=AD_BALANCE.offlineMinimum){s.ads??=createAds(s.adAt??0);s.ads.offline={id:`offline:${s.prestige.count}:${previousAt}:${now}`,amount:reward.toString(),at:now,chapter:s.prestige.count,claimed:false};}return reward.toString();}
export function parkCar(s:CityState,slot:number,id:string){const g=garageStats(s),q=garageCarQuote(s,id);if(!Number.isSafeInteger(slot)||slot<0||slot>=g.capacity||s.garages.slots[slot]!==null||!q?.affordable)return false;s.cash=new Decimal(s.cash).minus(q.cost).toString();s.garages.slots[slot]=id;return true;}
export function removeParkedCar(s:CityState,slot:number){if(!Number.isSafeInteger(slot)||slot<0||slot>=s.garages.slots.length||!s.garages.slots[slot])return false;s.garages.slots[slot]=null;return true;}

export function garageReplacementQuote(s:CityState,slot:number,id:string){const g=garageStats(s),q=garageCarQuote(s,id),previous=s.garages.slots[slot];if(!Number.isSafeInteger(slot)||slot<0||slot>=g.capacity||!previous||previous===id||!q)return null;const copy=structuredClone(s);copy.garages.slots[slot]=id;return {cost:q.cost,affordable:q.affordable,previous: GARAGE_CARS.find(c=>c.id===previous)!,next:q.car,before:g.rate,after:garageStats(copy).rate};}
export function replaceParkedCar(s:CityState,slot:number,id:string){const q=garageReplacementQuote(s,slot,id);if(!q?.affordable)return false;s.cash=new Decimal(s.cash).minus(q.cost).toString();s.garages.slots[slot]=id;return true;}

export function garageSupport(s:CityState){const g=garageStats(s),types=new Set(s.garages.slots.filter(Boolean)).size;return {crew:g.role==='crew'?Math.min(.32,g.occupied*.04+Math.max(0,types-1)*.02):0,heavy:g.role==='heavy'?Math.min(.4,s.garages.slots.reduce((sum,id)=>sum+(id?(GARAGE_CARS.find(c=>c.id===id)!.tier?.06:.02):0),0)):0};}
export function setGarageRole(s:CityState,role:string){if(s.run||!garageStats(s).open||!['rent','crew','heavy'].includes(role))return false;s.garages.role=role as GarageRole;return true;}
