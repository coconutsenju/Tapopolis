from pathlib import Path
p=Path('src/city-core.ts');s=p.read_text(encoding='utf-8')
s=s.replace("return gain/Math.pow(Math.max(9,skillCost(s,n.id).toNumber()),.32);", "const weights=s.logistics.doctrine==='precision'?[4,1,1,1,2,2,1,.5]:s.logistics.doctrine==='area'?[1,4,2,1,1,2,1,.5]:s.logistics.doctrine==='automation'?[1,1,1,2,1,2,4,.5]:[3,2,1,1,1,2,2,.5];\n  return weights[n.branch]*Math.min(1.5,.75+gain)/Math.max(9,skillCost(s,n.id).toNumber());")
s=s.replace("return [...main,...(other?[other]:[]),...candidates].filter((n,i,all)=>all.findIndex(q=>q.id===n.id)===i).slice(0,saving?1:3);", "return [...candidates.slice(0,1),...main,...(other?[other]:[]),...candidates].filter((n,i,all)=>all.findIndex(q=>q.id===n.id)===i).slice(0,saving?1:3);")
p.write_text(s,encoding='utf-8')
