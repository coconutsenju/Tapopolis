import {prestigeNeed,decimal,prestigeRequirements,prestigeGain,type CityState} from './city-core';
import {CITY_BALANCE} from './city-balance';
export function prestigeMeter(s:CityState){const conditions=prestigeRequirements(s),progress=conditions.reduce((sum,c,i)=>sum+Math.min(1,Math.max(0,c.value))*[.6,.3,.1][i],0),threshold=prestigeNeed(s),forecast=Math.min(CITY_BALANCE.maxPrestigeReward,Math.max(CITY_BALANCE.prestigeReward,decimal(s.campaignEarned).div(threshold).sqrt().mul(CITY_BALANCE.prestigeReward).floor().toNumber())),bonus=Math.round(s.prestige.count*CITY_BALANCE.prestigeStrength*100);return {completed:conditions.filter(c=>c.value>=1).length,progress:conditions.every(c=>c.value>=1)?1:Math.min(.9999,progress),forecast,bonus,gain:prestigeGain(s)};}



