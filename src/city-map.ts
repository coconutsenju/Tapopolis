// District experience is earned by completed jobs, never by idle time or misses.
// A shift snapshots its level: reaching a threshold cannot harden live targets.
export const MAP_BALANCE={maxLevel:40,firstGoal:24,goalGrowth:1.2,hpGrowth:1.14,payGrowth:1.23} as const;
export function mapGoal(level:number){return Math.ceil(MAP_BALANCE.firstGoal*Math.pow(MAP_BALANCE.goalGrowth,level-1));}
export function mapDevelopment(experience:number){let level=1,remaining=experience;while(level<MAP_BALANCE.maxLevel&&remaining>=mapGoal(level)){remaining-=mapGoal(level);level++;}const goal=mapGoal(level);return {level,current:remaining,goal,progress:level===MAP_BALANCE.maxLevel?1:remaining/goal,maxed:level===MAP_BALANCE.maxLevel};}
export function mapEconomicLevel(level:number){const n=Math.max(0,Math.min(MAP_BALANCE.maxLevel,level)-1);return n<=10?n:10+Math.log2(1+n-10);}
export function mapMultipliers(level:number,resistance=0,legacy=false){const n=legacy?Math.max(0,level-1):mapEconomicLevel(level);return {hp:Math.pow(MAP_BALANCE.hpGrowth,n*(1-Math.min(.6,Math.max(0,resistance)))),pay:Math.pow(MAP_BALANCE.payGrowth,n)};}
export function jobExperience(baseHp:number,rare:boolean,bonus=0){return Math.min(6,Math.max(1,baseHp/8))*(rare?1.5:1)*(1+bonus);}
