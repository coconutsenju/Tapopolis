import {TRANSPORT} from './city-transport';
// District-local levels. Existing type IDs and weighted traffic pools stay intact.
export const VEHICLE_LEVELS:Readonly<Record<number,number>>[]=[
 {0:1,7:1,1:2,2:3,8:5,9:7},
 {0:1,1:1,2:1,7:1,10:2,8:3,3:4,9:5,4:6},
 {2:1,4:1,5:1,9:3,11:5},
 {1:1,2:1,4:1,6:1,8:2,9:3,10:4,12:6},
 {13:1,14:3,15:6},
 {4:1,9:1,18:1,16:3,17:6}
];
export const vehicleLevel=(district:number,type:number)=>VEHICLE_LEVELS[district]?.[type]??Infinity;
export function availableTraffic(pool:readonly number[],district:number,level:number){return pool.filter(type=>vehicleLevel(district,type)<=level);}
export function nextVehicles(district:number,level:number){const entries=Object.entries(VEHICLE_LEVELS[district]).map(([type,at])=>({type:Number(type),level:at})).filter(n=>n.level>level).sort((a,b)=>a.level-b.level);return entries.filter(n=>n.level===entries[0]?.level).map(n=>({...n,name:TRANSPORT[n.type].name}));}
