import {decimal,type CityState} from './city-core';
import {AD_BALANCE,createAds,adMetric,type AdPlacement} from './city-ads-model';
export {AD_BALANCE};
export const adsState=(s:CityState)=>s.ads??=createAds(s.adAt??0);
export const onboardingFinished=(s:CityState)=>!s.tutorial.enabled||['done','skipped'].includes(s.tutorial.step);
export function canFullscreen(s:CityState,noAds=false){const a=s.ads??createAds(s.adAt??0);return !noAds&&!s.run&&!s.challenges?.active&&s.runs>=3&&onboardingFinished(s)&&!s.summary?.early&&a.sessionActive>=AD_BALANCE.sessionGrace&&(a.lastShown===null||a.active-a.lastShown>=AD_BALANCE.fullscreenGap)&&(a.lastAttempt===null||a.active-a.lastAttempt>=AD_BALANCE.failedGap);}
export function recordAdRequest(s:CityState,placement:AdPlacement,now:number){const a=adsState(s);if(placement==='fullscreen')a.lastAttempt=a.active;adMetric(a,'request',now,placement);}
export function recordAdShown(s:CityState,placement:AdPlacement,now:number){const a=adsState(s);a.lastShown=a.active;adMetric(a,'shown',now,placement);}
export function rewardReady(s:CityState,now:number){const at=Math.max(s.ads?.rewardedAt??0,s.adAt??0);return Number.isSafeInteger(now)&&now>0&&(!at||now-at>=AD_BALANCE.rewardGap);}
export function recordAdReward(s:CityState,placement:'shift'|'offline',now:number){const a=adsState(s);a.rewardedAt=now;a.lastShown=a.active;s.adAt=now;adMetric(a,'reward',now,placement);}
export function canClaimOffline(s:CityState,id:string,now:number){const r=s.ads?.offline;return !s.run&&!s.challenges?.active&&!!r&&r.id===id&&!r.claimed&&r.chapter===s.prestige.count&&rewardReady(s,now);}
export function claimOffline(s:CityState,id:string,now:number){if(!canClaimOffline(s,id,now))return false;const r=s.ads!.offline!;for(const key of ['cash','campaignEarned','lifetimeEarned'] as const)s[key]=decimal(s[key]).plus(r.amount).toString();s.garages.earned=decimal(s.garages.earned).plus(r.amount).toString();r.claimed=true;recordAdReward(s,'offline',now);return true;}
