import {createGarages} from './city-garages';
import {existingTutorial} from './city-tutorial';
import {createCity,SKILLS,PERKS,TRANSPORT,validCity,decimal,type CityState} from './city-core';
import {validCity as validV1,type CityState as OldCity,SKILLS as OLD_SKILLS} from './city-v1';
import {ORIGINAL_SKILL_IDS,ORIGINAL_PERK_IDS} from './city-catalog';
import {createLogistics,createPresets,PROTOCOLS} from './city-logistics';
import {mapDevelopment} from './city-map';
export function migrateCity(value:unknown):CityState|null{
 if(!validV1(value))return null;const old=value as OldCity,s=createCity();
 for(const key of ['revision','cash','campaignEarned','lifetimeEarned','runs','nextRun','district','lastClaimedRun'] as const)(s as unknown as Record<string,unknown>)[key]=old[key];
 s.mastery={...s.mastery,...old.mastery};s.prestige.points=old.prestige.points;s.prestige.total=old.prestige.total;s.prestige.count=old.prestige.count;
 const map:Record<string,string>={express:'surge',impulse:'wave',brigade:'brigade'};
 for(const n of OLD_SKILLS){const id=map[n.id]??n.id,def=SKILLS.find(q=>q.id===id)!;s.skills[id]=Math.min(def.max,old.skills[n.id]);for(let rank=def.max;rank<old.skills[n.id];rank++)s.cash=decimal(s.cash).plus(decimal(n.cost).mul(decimal(1.7).pow(rank)).ceil()).toString();}
 const unlock=(id:string)=>{const def=SKILLS.find(n=>n.id===id)!;for(const [parent,rank] of def.requires){s.skills[parent]=Math.max(s.skills[parent],rank);unlock(parent);}};for(const n of SKILLS)if(s.skills[n.id])unlock(n.id);
 for(const [oldId,id] of [['force','pPower'],['flow','pCapacity'],['cooldown','pSpeed']] as const){const def=PERKS.find(n=>n.id===id)!;s.prestige.perks[id]=Math.min(def.max,old.prestige.perks[oldId]);const oldRank=old.prestige.perks[oldId],newRank=s.prestige.perks[id],refund=(oldRank*(oldRank+1)-newRank*(newRank+1))/2;s.prestige.points=Math.min(s.prestige.total,s.prestige.points+refund);if(id==='pSpeed'&&s.prestige.perks[id])s.prestige.perks.pAuto=1;}
 // Settle already performed work once; the old two-minute timer is not resumed.
 if(old.run&&old.run.id>old.lastClaimedRun){const r=old.run;for(const key of ['cash','campaignEarned','lifetimeEarned'] as const)s[key]=decimal(s[key]).plus(r.earned).toString();s.runs++;s.lastClaimedRun=r.id;s.campaignTime=r.elapsed;s.lifetimeTime=r.elapsed;s.summary={id:r.id,district:r.district,earned:r.earned,served:r.served,missed:r.missed,clicks:r.clicks,duration:Math.min(120000,r.elapsed),early:true};}else if(old.summary)s.summary={...old.summary};
 existingTutorial(s);return s;
}

// Only fill newly introduced mastery counters. Validate every other field,
// including original counters, before accepting an older version-2 save.
export function expandTransportSave(value:unknown):CityState|null{
 if(!value||typeof value!=='object'||(value as CityState).version!==2)return null;
 const s=structuredClone(value) as CityState;if(!s.mastery||typeof s.mastery!=='object')return null;
 let changed=false;for(const def of TRANSPORT.slice(7))if(!Object.hasOwn(s.mastery,def.id)){s.mastery[def.id]=0;changed=true;}
 if(!s.skills||!s.prestige?.perks)return null;
 for(const def of SKILLS)if(!ORIGINAL_SKILL_IDS.has(def.id)&&!Object.hasOwn(s.skills,def.id)){s.skills[def.id]=0;changed=true;}
 for(const def of PERKS)if(!ORIGINAL_PERK_IDS.has(def.id)&&!Object.hasOwn(s.prestige.perks,def.id)){s.prestige.perks[def.id]=0;changed=true;}
 if(!Object.hasOwn(s,'mapExperience')){s.mapExperience=[0,0,0,0];changed=true;}
 if(!Object.hasOwn(s,'logistics')){s.logistics=createLogistics();changed=true;}
 if(Array.isArray(s.mapExperience)&&s.mapExperience.length===4){s.mapExperience.push(0,0);changed=true;}
 if(Array.isArray(s.logistics?.districtPeaks)&&s.logistics.districtPeaks.length===4){s.logistics.districtPeaks.push(1,1);changed=true;}
 if(s.logistics?.protocols)for(const p of PROTOCOLS.slice(6))if(!Object.hasOwn(s.logistics.protocols,p.id)){s.logistics.protocols[p.id]=0;changed=true;}
 if(s.run){for(const [key,value] of Object.entries({mapLevel:mapDevelopment(s.mapExperience?.[s.run.district]??0).level,mapXp:0,contract:false,bestCombo:s.run.combo}))if(!Object.hasOwn(s.run,key)){(s.run as unknown as Record<string,unknown>)[key]=value;changed=true;}}
 if(!Object.hasOwn(s,'progressionVersion')){
  const originalDoctrine=(s.logistics as unknown as {doctrine:string}).doctrine;
  if(!['balanced','precision','income','area','automation'].includes(originalDoctrine))return null;
  if(!Object.hasOwn(s,'lastShiftRewards')){s.lastShiftRewards=Array.from({length:6},(_,i)=>s.summary?.district===i?s.summary.earned:null);}
  if(!Object.hasOwn(s.logistics,'presets')){s.logistics.presets=createPresets();}
  if(originalDoctrine==='income')s.logistics.doctrine='area';
  if(s.logistics.doctrine!=='balanced')s.logistics.presets[s.logistics.doctrine]=[...s.logistics.slots];
  if(s.run&&!Object.hasOwn(s.run,'balanceVersion')){
   s.run.balanceVersion=2;s.run.legacyDoctrine=originalDoctrine as NonNullable<CityState['run']>['legacyDoctrine'];
   s.run.specialization={target:0,hits:0,at:0,priority:0,until:0,directCount:0,burst:false};
  }
  s.progressionVersion=3;changed=true;
 }
 if(!Object.hasOwn(s,'garages')){s.garages=createGarages();changed=true;}
 if(!Object.hasOwn(s,'tutorial')){existingTutorial(s);changed=true;}
 return changed&&validCity(s)?s:null;
}

