from pathlib import Path
p=Path('work/simulate-three-builds.ts');s=p.read_text(encoding='utf-8')
s=s.replace('createCity,startRun,tick','decimal,createCity,startRun,tick').replace('copy.cash=String(Number(s.summary!.earned)*(s.summary!.rewarded?2:1));','copy.cash=decimal(s.summary!.earned).mul(s.summary!.rewarded?2:1).toString();')
s=s.replace('let ranks=0,newNodes=0;while(true)','let ranks=0,newNodes=0;const bought:any[]=[];while(true)').replace("const q=purchaseSkill(copy,n.id,'max');ranks+=q.ranks;","const q=purchaseSkill(copy,n.id,'max');bought.push({id:n.id,effect:n.effect,tier:n.tier,cost:q.cost,ranks:q.ranks,new:!owned.has(n.id)});ranks+=q.ranks;").replace('ranks,newNodes});','ranks,newNodes,bought});')
p.write_text(s,encoding='utf-8')
