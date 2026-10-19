import {transportPosition} from './city-motion';
import {trafficOverlap,leftDistrict,type TrafficTarget} from './city-traffic';
import type {VehiclePose} from './city-render';
interface Departure {target:TrafficTarget;district:number;units:number;speed:number;motionVersion:2|3;elapsed:number;age:number;opacity:number;source:'manual'|'crew'}
export class Departures {
 private entries:Departure[]=[];private last:number|undefined;
 clear(){this.entries=[];this.last=undefined;}
 add(target:TrafficTarget,pose:VehiclePose,district:number,units:number,elapsed:number,speed:number,motionVersion:2|3=3,source:'manual'|'crew'='manual'){
  if(this.entries.some(q=>q.target.id===target.id))return;
  this.entries.push({target:{...target,...pose},district,units,elapsed,speed,motionVersion,age:0,opacity:1,source});
  this.entries=this.entries.slice(-24);
 }
 step(now:number,paused:boolean,live:readonly (VehiclePose&{type:number})[]){
  const delta=this.last===undefined||paused?0:Math.min(100,Math.max(0,now-this.last));this.last=now;
  const departing:(VehiclePose&{type:number})[]=[];
  this.entries=this.entries.filter(q=>{
   q.age+=delta;q.elapsed+=delta;
   const next=transportPosition(q.target.type,(q.elapsed-q.target.bornAt)*q.speed,q.target.offset,q.target.variant,q.district,q.motionVersion);
   // Departures are visual only. Never let a completed car overlap a live
   // hitbox or imply that clicking it could pay a second reward.
   if([...live,...departing].some(t=>trafficOverlap({...next,type:q.target.type,role:q.target.role},t,q.units,2)))return false;
   Object.assign(q.target,next);q.opacity=Math.min(1,(2400-q.age)/550);
   const visible=q.age<2400&&!leftDistrict(q.target,q.district,q.units);
   if(visible)departing.push({...q.target});return visible;
  });
  return this.entries;
 }
 get count(){return this.entries.length;}
}
