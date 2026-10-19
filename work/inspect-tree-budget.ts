import {createCity,SKILLS,skillCost,decimal,chapterUnlocked,canBuySkill,purchaseSkill} from '../src/city-core';
for(let chapter=0;chapter<10;chapter++){
 const s=createCity();s.prestige.count=chapter;let total=decimal(0);
 for(const n of SKILLS.filter(n=>chapterUnlocked(s,n))){for(let rank=0;rank<n.max;rank++){s.skills[n.id]=rank;total=total.plus(skillCost(s,n.id));}s.skills[n.id]=0;}
 s.cash='1e100';s.campaignEarned='1e100';let spent=decimal(0),nodes=0,ranks=0;
 while(true){const n=SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>skillCost(s,a.id).cmp(skillCost(s,b.id)))[0];if(!n)break;const q=purchaseSkill(s,n.id,'max');spent=spent.plus(q.cost);nodes++;ranks+=q.ranks;}
 console.log(JSON.stringify({chapter:chapter+1,allRankCost:total.toString(),reachablePurchaseCost:spent.toString(),nodes,ranks}));
}
