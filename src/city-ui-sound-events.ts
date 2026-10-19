import {DISTRICTS,districtUnlocked,type CityState} from './city-core';
import {mapDevelopment} from './city-map';
import {vehicleLevel} from './city-vehicle-unlocks';
export function soundProgress(s:CityState){const levels=s.mapExperience.map(x=>mapDevelopment(x).level);const vehicles=new Set(DISTRICTS.filter(d=>districtUnlocked(s,d.id)).flatMap(d=>d.types.filter(t=>vehicleLevel(d.id,t)<=levels[d.id])));return {levels,vehicles};}
export function progressSound(before:ReturnType<typeof soundProgress>,after:ReturnType<typeof soundProgress>){return after.levels.some((level,i)=>level>before.levels[i])||[...after.vehicles].some(id=>!before.vehicles.has(id));}
