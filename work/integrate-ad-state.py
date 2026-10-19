from pathlib import Path
def edit(name,old,new):
 p=Path(name);s=p.read_text(encoding='utf-8');assert s.count(old)==1,(name,old[:80],s.count(old));p.write_text(s.replace(old,new),encoding='utf-8')
edit('src/city-core.ts',"import {chapterWorkScale}","import {createAds,validAds,type CityAds} from './city-ads-model';\nimport {chapterWorkScale}")
edit('src/city-core.ts','export interface CityState{events?', 'export interface CityState{ads?:CityAds;events?')
edit('src/city-core.ts','return {challenges:createChallenges()', 'return {ads:createAds(),challenges:createChallenges()')
edit('src/city-core.ts','if(!s||!validEvents(s.events)', 'if(!s||!validAds(s.ads)||!validEvents(s.events)')
edit('src/city-core.ts','s.garages=createGarages(s.garages.lastAt);', 'if(s.ads)delete s.ads.offline;s.garages=createGarages(s.garages.lastAt);')
edit('src/city-garages.ts',"import Decimal from 'decimal.js';", "import Decimal from 'decimal.js';\nimport {AD_BALANCE,createAds} from './city-ads-model';")
edit('src/city-garages.ts','const elapsed=s.garages.lastAt===0?0:now-s.garages.lastAt;', 'const previousAt=s.garages.lastAt,elapsed=previousAt===0?0:now-previousAt;')
edit('src/city-garages.ts','s.garages.earned=new Decimal(s.garages.earned).plus(reward).toString();return reward.toString();',"s.garages.earned=new Decimal(s.garages.earned).plus(reward).toString();if(offline&&elapsed>=AD_BALANCE.offlineMinimum){s.ads??=createAds(s.adAt??0);s.ads.offline={id:`offline:${s.prestige.count}:${previousAt}:${now}`,amount:reward.toString(),at:now,chapter:s.prestige.count,claimed:false};}return reward.toString();")
edit('src/city-storage.ts',"import {createEvents}","import {createAds} from './city-ads-model';\nimport {createEvents}")
edit('src/city-storage.ts','const eventsUpdated=', 'const adsUpdated=state.ads===undefined;if(adsUpdated)state.ads=createAds(state.adAt??0);\n const eventsUpdated=')
# Include the ad migration in the existing atomic publication path and keep its exact original backup.
p=Path('src/city-storage.ts');s=p.read_text(encoding='utf-8');s=s.replace('if(eventsUpdated||motionUpdated','if(adsUpdated||eventsUpdated||motionUpdated').replace('if(eventsUpdated||original===null','if(adsUpdated||eventsUpdated||original===null');s=s.replace("let expected=JSON.stringify(state);", "let expected=JSON.stringify(state);if(adsUpdated&&original!==null)storage.setItem(`${CITY_KEY}-ads-v1-backup`,original);");p.write_text(s,encoding='utf-8')
