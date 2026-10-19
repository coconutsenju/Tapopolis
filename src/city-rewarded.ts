import {decimal,type CityState} from './city-core';
import {AD_BALANCE,onboardingFinished,rewardReady,recordAdReward} from './city-ads';
export {AdController as RewardedVideo} from './city-ad-controller';
export const REWARD_AD_INTERVAL=AD_BALANCE.rewardGap;
export function canClaimShiftBonus(s:CityState,id:number,now:number){const r=s.summary;return !s.run&&!s.challenges?.active&&!!r&&r.id===id&&r.id===s.lastClaimedRun&&!r.rewarded&&!r.early&&s.runs>=3&&onboardingFinished(s)&&decimal(r.earned).gt(0)&&rewardReady(s,now);}
export function claimShiftBonus(s:CityState,id:number,now:number){if(!canClaimShiftBonus(s,id,now))return false;const reward=s.summary!.earned;for(const key of ['cash','campaignEarned','lifetimeEarned'] as const)s[key]=decimal(s[key]).plus(reward).toString();s.summary!.rewarded=true;recordAdReward(s,'shift',now);return true;}
