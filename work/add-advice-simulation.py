from pathlib import Path
p=Path('work/simulate-three-builds.ts');s=p.read_text(encoding='utf-8').replace('prestige,type CityState','prestige,recommendedSkills,type CityState').replace('seed?:number}', 'seed?:number;advice?:boolean}')
s=s.replace("const n=SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>skillCost(s,a.id).toNumber()/weights[a.branch]-skillCost(s,b.id).toNumber()/weights[b.branch])[0];", "const n=options.advice?recommendedSkills(s)[0]:SKILLS.filter(n=>canBuySkill(s,n.id)).sort((a,b)=>skillCost(s,a.id).toNumber()/weights[a.branch]-skillCost(s,b.id).toNumber()/weights[b.branch])[0];")
p.write_text(s,encoding='utf-8')
