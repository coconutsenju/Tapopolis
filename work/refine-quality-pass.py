from pathlib import Path
p=Path('src/city-main.ts');s=p.read_text(encoding='utf-8')
s=s.replace('ctx.drawImage(im,...d.source,','ctx.drawImage(im,d.source[0],d.source[1],d.source[2],d.source[3],')
s=s.replace('before=!!state.run,events:ServiceEvent[]=[];','before=!!state.run,events:ServiceEvent[]=[],crewChanges:{target:Target;hp:number}[]=[];')
s=s.replace('const value=fn(s);syncTutorial(s);',"if(settle&&previous&&s.run?.id===previous.id){for(const target of previous.targets){const t=s.run.targets.find(q=>q.id===target.id);if(t&&t.hp<target.hp)crewChanges.push({target,hp:t.hp});}}const value=fn(s);syncTutorial(s);")
old="if(previous&&state.run?.id===previous.id){for(const t of previous.targets){const current=state.run.targets.find(q=>q.id===t.id),pose=paintedTargets.get(t.id);if(current&&pose&&current.hp<t.hp){crewWork.set(t.id,now);fuelEffects.trigger(t.id,t.type,pose,DISTRICTS[previous.district].scale,1-t.hp/t.maxHp,1-current.hp/current.maxHp,false,false);}}}"
new="if(previous){for(const {target:t,hp} of crewChanges){const pose=paintedTargets.get(t.id);if(pose){crewWork.set(t.id,now);fuelEffects.trigger(t.id,t.type,pose,DISTRICTS[previous.district].scale,1-t.hp/t.maxHp,1-hp/t.maxHp,false,false);}}}"
assert old in s;s=s.replace(old,new)
p.write_text(s,encoding='utf-8')
