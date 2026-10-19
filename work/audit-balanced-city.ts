import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createCity,prestige,PERKS,canBuySkill,skillCost,purchaseSkill,prestigeNeed,SKILLS,chapterUnlocked,decimal} from '../src/city-core';
import {simulate} from './simulate-three-builds';
const modes=['precision','area','automation'] as const;
const skipVariants=process.argv.includes('--no-variants');const results:any[]=skipVariants?JSON.parse(fs.readFileSync('verification/balanced-city-audit.json','utf8')).results.filter((r:any)=>r.scenario):[];
const chapterCount=Number(process.argv[2]??3);
for(const mode of modes){const s=createCity();let previous=0;for(let chapter=0;chapter<chapterCount;chapter++){
 const {state,purchases,...r}=simulate(mode,2,false,s,120*60000,false,{audit:'all'});
 assert.ok(r.ready,mode+' unreachable chapter '+chapter);
 assert.ok(previous===0||r.wallMinutes>=previous+2,'next chapter must take at least two minutes longer');previous=r.wallMinutes;
 assert.ok(r.tailMinutes<=2,'empty farm tail');
 const burstNodes=Math.max(...r.bursts.map(b=>b.newNodes)),burstRanks=Math.max(...r.bursts.map(b=>b.ranks));
 const available=SKILLS.filter(n=>chapterUnlocked(s,n));
 assert.ok(burstNodes<available.length*.25,'quarter-tree single-shift burst');
 assert.ok(burstRanks<available.reduce((sum,n)=>sum+n.max,0)*.25,'quarter-ranks single-shift burst');
 results.push({chapter:chapter+1,...r,burstNodes,burstRanks});
 console.log(JSON.stringify({chapter:chapter+1,mode,minutes:r.wallMinutes,nodes:r.learned,tail:r.tailMinutes,burstNodes,burstRanks}));
 prestige(s);for(let i=0;i<3;i++){const n=PERKS.filter(n=>canBuySkill(s,n.id,true)).sort((a,b)=>skillCost(s,a.id,true).cmp(skillCost(s,b.id,true)))[0];if(n)purchaseSkill(s,n.id,'max',true);}
}}
if(!skipVariants)for(const mode of modes)for(const scenario of [{name:'one click per second',cps:1,farms:false,options:{}},{name:'single-rank purchases',cps:2,farms:false,options:{purchase:'one' as const}},{name:'garages',cps:2,farms:true,options:{}},{name:'different seed',cps:2,farms:false,options:{seed:307}}]){
 const {state,purchases,...r}=simulate(mode,scenario.cps,false,createCity(),120*60000,scenario.farms,scenario.options);
 assert.ok(r.ready,mode+' '+scenario.name+' unreachable');assert.ok(r.tailMinutes<=2);
 results.push({scenario:scenario.name,...r});console.log(JSON.stringify({scenario:scenario.name,mode,minutes:r.wallMinutes,nodes:r.learned,tail:r.tailMinutes}));
}
const budgets=[];
for(let chapter=0;chapter<10;chapter++){const s=createCity();s.prestige.count=chapter;let sum=decimal(0);for(const n of SKILLS.filter(n=>chapterUnlocked(s,n)))for(let rank=0;rank<n.max;rank++){s.skills[n.id]=rank;sum=sum.plus(skillCost(s,n.id));}const goal=prestigeNeed(s);assert.ok(goal.lt(sum.mul(.6)),'prestige exceeds upgrade budget: '+chapter);budgets.push({chapter:chapter+1,goal:goal.toString(),tree:sum.toString(),ratio:goal.div(sum).toNumber()});}
fs.writeFileSync('verification/balanced-city-audit.json',JSON.stringify({model:'Real core rules, 6 seconds of menus, up to 3 purchases per shift; adaptive map selection retries profitable maps; burst audit spends only the latest shift payout with no carried savings',results,budgets},null,2));
