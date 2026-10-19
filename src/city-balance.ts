export const PREVIEW_AD_PRESTIGE_CURVE=["2800000","37230716","92120861","322476025","672739007","1800000000","5000000000","10649933478","14000000000","84655699418"] as readonly string[];
export const PRE_AD_PRESTIGE_CURVE=["4000000","37230716","92120861","322476025","672739007","1800000000","5000000000","8000000000","14000000000","28000000000"] as readonly string[];
export const INTERIM_PRESTIGE_CURVE=["4000000","37230716","92120861","322476025","672739007","1386128472","4127171723","6631484514","9000000000","14000000000"] as readonly string[];
export const LEGACY_PRESTIGE_CURVE=["4000000","37230716","92120861","257980820","480527862","1155107060","2579482327","3758635993","5477842011","7984444411"] as readonly string[];
export const PREVIOUS_PRESTIGE_CURVE=["4000000","37230716","92120861","257980820","480527862","1155107060","2579482327","4278377106","6916268986","10623458736"] as readonly string[];
// Progress gates are separate from rendering and traffic density. First
// prestige is tuned through earned development, never elapsed-time locks.
export const CITY_BALANCE={
 districtUnlocks:[0,4000,18000,45000,250000,750000],
 prestigeEarned:2800000,
 prestigeMapLevel:10,
 prestigeMapStep:1,
 prestigeMapCap:30,
 prestigeReward:6,
 maxPrestigeReward:24,
 prestigeStrength:.08,
 chapterGrowth:1.35,
 workBaseStep:.22,
 workAcceleration:.012,
 // Jointly calibrated with chapterPrices: see verification/ad-economy.json.
 prestigeCurve:["2800000","37230716","92120861","322476025","889697338","1800000000","5000000000","12247423500","14084537025","50103074191"] as string[],
 firstPrestigeTargetMinutes:[20,30]
} as const;
export const SPECIALIZATION_BALANCE={
 precision:{manual:1.25,automatic:.75,hits:3,window:1500,burst:2},
 area:{manual:1.05,radius:1.35,targets:3,work:1.6},
 automation:{manual:.8,automatic:1.75,interval:.8,minimum:1,priority:6000}
} as const;
export const ADVICE_BALANCE={
 lateUtility:0,
 weights:{precision:[4,1,1,1,2,2,1,.5],area:[1,4,2,1,1,2,1,.5],automation:[1.3,1.2,1,2.3,1,2.8,5.5,.5],balanced:[3,2,1,1,1,2,2,.5]} as Record<string,number[]>,
 lateWeights:{precision:[4,1,1,1,2,2,1,.5],area:[1,4,2,1,1,2,1,.5],automation:[1,1,1,2,1,2,4,.5],balanced:[3,2,1,1,1,2,2,.5]} as Record<string,number[]>
};
export const COST_BALANCE={
 firstPower:9,
 ordinaryGrowth:2.8,
 permanentGrowth:1.6,
 advancedFactor:.20,
 lateAdvancedFactor:.65,
 expansionFactor:3,
 chapterCostGrowth:1.45,
 // Entry skills stay inexpensive; deeper purchases scale with each chapter.
 chapterPrices:[1,1.35,2.2,3.6905625,6.098285475,9.5,24,36,60,90] as number[],
 expansionPrices:[25000,40000,60000,90000,130000,180000,250000,350000,200000,280000,380000,520000,700000,950000,1300000,1800000]
} as const;

// Velocity changes never alter spawn count, lane geometry or body scale.
export const MOTION_BALANCE={road:2.2,rail:1.5,air:1.6,water:1.4,flowTariff:1.5} as const;

// More work in each chapter, with acceleration that stays serviceable for
// finite skill caps. The snapshot keeps an existing shift on its old rules.
export function chapterWorkScale(count:number){return Math.min(1e8,1+CITY_BALANCE.workBaseStep*count+CITY_BALANCE.workAcceleration*count*Math.max(0,count-1));}
