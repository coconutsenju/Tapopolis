from pathlib import Path
p=Path('work/simulate-three-builds.ts');s=p.read_text(encoding='utf-8')
def replace(old,new):
 global s
 assert s.count(old)==1,(old[:100],s.count(old));s=s.replace(old,new)
replace("import {canService}","import {canFullscreen,recordAdRequest,recordAdShown} from '../src/city-ads';\nimport {touchAdSession,addAdActivity} from '../src/city-ads-model';\nimport {canClaimShiftBonus,claimShiftBonus} from '../src/city-rewarded';\nimport {canService}")
replace("patrol?:'avoid'|'mistake'", "patrol?:'avoid'|'mistake';ads?:'none'|'fullscreen'|'rewarded'")
replace('if(farms)s.garages.lastAt=1000000;', "const adMode=options.ads??'none',origin=Math.max(1700000000000,s.ads?.lastSeen??0);let fullAds=0,rewardAds=0;if(s.ads)touchAdSession(s.ads,origin);if(farms)s.garages.lastAt=1000000;")
replace('const before=s.lifetimeTime;startRun', "if(adMode!=='none'&&canFullscreen(s)){recordAdRequest(s,'fullscreen',origin+wall);recordAdShown(s,'fullscreen',origin+wall);wall+=30000;fullAds++;}const before=s.lifetimeTime;startRun")
replace('wall+=s.lifetimeTime-before+6000;if(farms)', "const played=s.lifetimeTime-before;wall+=played+6000;if(s.ads){addAdActivity(s.ads,played);touchAdSession(s.ads,origin+wall);}if(s.runs>=3)s.tutorial.step='done';if(adMode==='rewarded'&&canClaimShiftBonus(s,s.summary!.id,origin+wall)){recordAdRequest(s,'shift',origin+wall);recordAdShown(s,'shift',origin+wall);wall+=30000;assert.ok(claimShiftBonus(s,s.summary!.id,origin+wall));rewardAds++;if(s.ads)touchAdSession(s.ads,origin+wall);}if(farms)")
replace('copy.cash=s.summary!.earned;', "copy.cash=String(Number(s.summary!.earned)*(s.summary!.rewarded?2:1));")
replace('return {mode,cps,farms,garageEarned:', 'return {mode,cps,farms,fullAds,rewardAds,adMinutes:(fullAds+rewardAds)*.5,garageEarned:')
p.write_text(s,encoding='utf-8')
