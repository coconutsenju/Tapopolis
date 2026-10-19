import type {SpecialRole} from './city-special';
import {transportPosition} from './city-motion';
import {vehicleDimensions,footprint,type VehiclePose} from './city-render';
import {isWater} from './city-transport';
export interface TrafficTarget extends VehiclePose {id:number;type:number;bornAt:number;offset:number;variant:number;stopped?:boolean;waiting?:boolean}
export const TRAFFIC_GAP=10;

// Separating axes cover rotated bodies rather than treating every vehicle as
// a horizontal rectangle. The clearance also protects intermediate frames.
export function trafficOverlap(a:VehiclePose&{type:number},b:VehiclePose&{type:number},units:number,gap=TRAFFIC_GAP){
 const da=vehicleDimensions(a.type,units,a.role),db=vehicleDimensions(b.type,units,b.role),dx=b.x-a.x,dy=b.y-a.y;
 if(a.angle===0&&b.angle===0)return Math.abs(dx)<(da.width+db.width)/2+gap-1e-8&&Math.abs(dy)<(da.height+db.height)/2+gap-1e-8;
 const ca=Math.cos(a.angle),sa=Math.sin(a.angle),cb=Math.cos(b.angle),sb=Math.sin(b.angle);
 if(Math.abs(dx)>=(Math.abs(ca)*da.width+Math.abs(sa)*da.height+Math.abs(cb)*db.width+Math.abs(sb)*db.height)/2+gap||Math.abs(dy)>=(Math.abs(sa)*da.width+Math.abs(ca)*da.height+Math.abs(sb)*db.width+Math.abs(cb)*db.height)/2+gap)return false;
 for(const [x,y] of [[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]]){const ra=Math.abs(x*ca+y*sa)*da.width/2+Math.abs(-x*sa+y*ca)*da.height/2,rb=Math.abs(x*cb+y*sb)*db.width/2+Math.abs(-x*sb+y*cb)*db.height/2;if(Math.abs(dx*x+dy*y)>=ra+rb+gap-1e-8)return false;}return true;
}
export function clearPosition(candidate:TrafficTarget,targets:readonly TrafficTarget[],units:number){return !targets.some(t=>t.id!==candidate.id&&!t.waiting&&trafficOverlap(candidate,t,units));}
export function entryOffset(type:number,district:number,units:number,motionVersion:2|3=3,role?:SpecialRole){if(isWater(type))return 0;const pos=transportPosition(type,0,0,0,district),size=footprint(type,pos.angle,units,role);return (motionVersion===2?-1:1)*((district===2?size.height:size.width)/2+14);}
export function visibleVehicle(t:TrafficTarget,units:number){if(t.waiting)return false;const d=footprint(t.type,t.angle,units,t.role);return t.x+d.width/2>0&&t.x-d.width/2<1000&&t.y+d.height/2>0&&t.y-d.height/2<600;}
export function leftDistrict(t:TrafficTarget,district:number,units:number){if(t.waiting||isWater(t.type))return false;const d=footprint(t.type,t.angle,units,t.role);if(district<2&&t.type===1&&t.variant===0)return t.y+d.height/2<0;return district===2?t.y-d.height/2>600:t.x-d.width/2>1000||t.y-d.height/2>600;}
export function advanceTraffic(targets:TrafficTarget[],elapsed:number,step:number,speed:number,district:number,units:number,motionVersion:2|3=3){
 const order=targets.filter(t=>!t.waiting).slice().sort((a,b)=>district===2?b.y-a.y:b.x-a.x);
 for(const t of order){const next=transportPosition(t.type,(elapsed-t.bornAt)*speed,t.offset,t.variant,district,motionVersion);
  const safe=(pos:VehiclePose)=>{const turn=Math.atan2(Math.sin(pos.angle-t.angle),Math.cos(pos.angle-t.angle));return clearPosition({...t,...pos},targets,units)&&clearPosition({...t,x:(t.x+pos.x)/2,y:(t.y+pos.y)/2,angle:t.angle+turn/2},targets,units);};
  if(safe(next)){t.stopped=false;Object.assign(t,next);continue;}
  // Find a safe partial step rather than alternating full speed and a stop.
  // Freeze only the untravelled part of the route clock. The following car
  // can then match its leader's speed while keeping the complete body gap.
  let low=0,high=1,pose:VehiclePose=t;for(let i=0;i<6;i++){const f=(low+high)/2,candidate=transportPosition(t.type,(elapsed-step+step*f-t.bornAt)*speed,t.offset,t.variant,district,motionVersion);if(safe(candidate)){low=f;pose=candidate;}else high=f;}
  t.stopped=true;t.bornAt+=step*(1-low);Object.assign(t,pose);
 }
}
// Use the exact same traffic solver for the small render-time prediction.
export function previewTraffic(targets:readonly TrafficTarget[],elapsed:number,ahead:number,speed:number,district:number,units:number,motionVersion:2|3=3){const copy=targets.map(t=>({...t}));let left=Math.max(0,ahead),time=elapsed;while(left>0){const step=Math.min(100,left);left-=step;time+=step;advanceTraffic(copy,time,step,speed,district,units,motionVersion);}return new Map(copy.filter(t=>visibleVehicle(t,units)).map(t=>[t.id,{x:t.x,y:t.y,angle:t.angle,role:t.role}]));}

export function fullyVisibleVehicle(t:TrafficTarget,units:number){if(t.waiting)return false;const d=footprint(t.type,t.angle,units,t.role);return t.x-d.width/2>=12&&t.x+d.width/2<=988&&t.y-d.height/2>=12&&t.y+d.height/2<=588;}
