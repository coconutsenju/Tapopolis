import {specialArt,type SpecialRole} from './city-special';
import {TRANSPORT} from './city-transport';
// Approximate physical lengths for the prototype, shared across camera sizes.
// Source bounds were measured on the original alpha; files are never stretched.
export const VEHICLE_GEOMETRY=TRANSPORT.map(({length,source})=>({length,source}));
export function vehicleDimensions(type:number,unitsPerMeter=12,role?:SpecialRole){const g=specialArt(type,role)??VEHICLE_GEOMETRY[type];const width=g.length*unitsPerMeter;return {width,height:width*g.source[3]/g.source[2],source:g.source};}
export function footprint(type:number,angle:number,unitsPerMeter:number,role?:SpecialRole){const d=vehicleDimensions(type,unitsPerMeter,role);return {width:Math.abs(Math.cos(angle))*d.width+Math.abs(Math.sin(angle))*d.height,height:Math.abs(Math.sin(angle))*d.width+Math.abs(Math.cos(angle))*d.height};}
export interface VehiclePose {x:number;y:number;angle:number;role?:SpecialRole}
// Transform the cursor into sprite space and measure the nearest point on
// its hitbox. This tests the actual circle, including edge/corner tangency.
export function hitsVehicle(type:number,pose:VehiclePose,x:number,y:number,unitsPerMeter:number,radius=0){
 const dx=x-pose.x,dy=y-pose.y,c=Math.cos(pose.angle),s=Math.sin(pose.angle);
 const localX=dx*c+dy*s,localY=-dx*s+dy*c,d=vehicleDimensions(type,unitsPerMeter,pose.role);
 const gapX=Math.max(0,Math.abs(localX)-d.width/2),gapY=Math.max(0,Math.abs(localY)-d.height/2);
 return radius>=0&&gapX*gapX+gapY*gapY<=radius*radius+1e-9;
}
