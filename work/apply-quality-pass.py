from pathlib import Path
root=Path(__file__).resolve().parents[1]
def edit(name,old,new):
 p=root/name;s=p.read_text(encoding='utf-8-sig');assert old in s,(name,old[:100]);p.write_text(s.replace(old,new,1),encoding='utf-8')
edit('src/city-core.ts','export function recommendedSkills(s:CityState){','export function cheapestRecommendedSkills(s:CityState){')
edit('src/city-core.ts','export const EFFECT_LIMITS:', '''// Advice favours an immediate, useful change over an unrelated cheap node.
export function recommendedSkills(s:CityState,saving=false){
 const copy=saving?{...s,cash:'1e100',run:null}:s,p=stats({...s,run:null}),g=garageStats(s),e=effects(s),branches=BUILD_BRANCHES[s.logistics.doctrine];
 const utility=(n:NodeDef)=>{
  if(n.effect.startsWith('garage')&&n.effect!=='garageOpen'&&!g.occupied)return 0;
  if(n.effect==='garageSlots'&&g.occupied<g.capacity)return 0;
  if(['autoSpeed','autoTargets','autoCrit','steady','synergy'].includes(n.effect)&&!p.autoPower)return 0;
  if(n.effect==='critPower'&&!p.critical)return 0;
  if(n.effect==='relay'&&!p.chain)return 0;
  const v=n.value;
  let gain=n.effect==='power'?v/(1+(e.power??0))*7:n.effect==='radius'?v/(32+(e.radius??0))*4:n.effect==='duration'?v/(p.duration/1000)*4:n.effect==='auto'||n.effect==='autoPower'?v/(1+p.autoPower)*(s.logistics.doctrine==='automation'?7:3):n.effect==='autoSpeed'?v*3:n.effect==='autoTargets'?v/(1+p.autoTargets)*3:n.effect==='chain'?v/(1+p.chain)*2:n.effect==='garageOpen'?.5:n.effect.startsWith('garage')?.18:Math.min(1,Math.abs(v))*.9;
  if(['profit','districtPay','report','dividend','levelPay','flowSpeed'].includes(n.effect))gain*=2;
  if(branches.includes(n.branch))gain*=1.45;
  // A first useful rank beats a long saving detour. Increasing rank prices
  // naturally rotate recommendations without imposing a purchase quota.
  return gain/Math.pow(Math.max(9,skillCost(s,n.id).toNumber()),.32);
 };
 const candidates=SKILLS.filter(n=>canBuySkill(copy,n.id)).map(n=>({n,score:utility(n)})).filter(q=>q.score>0).sort((a,b)=>b.score-a.score||skillCost(s,a.n.id).cmp(skillCost(s,b.n.id))).map(q=>q.n);
 if(s.tutorial.enabled&&s.tutorial.step==='upgrade'){const power=candidates.find(n=>n.id==='power');if(power)return [power,...candidates.filter(n=>n!==power)].slice(0,3);}
 const main=candidates.filter(n=>branches.includes(n.branch)).slice(0,2),other=candidates.find(n=>!branches.includes(n.branch));
 return [...main,...(other?[other]:[]),...candidates].filter((n,i,all)=>all.findIndex(q=>q.id===n.id)===i).slice(0,saving?1:3);
}
export const EFFECT_LIMITS:''')
edit('src/city-simple-ui.ts',"SKILLS.filter(n=>{return canBuySkill({...s,cash:'1e100',run:null},n.id);}).sort((a,b)=>skillCost(s,a.id).cmp(skillCost(s,b.id))).slice(0,1)","recommendedSkills(s,true)")
edit('src/city-tree.ts',"group.filter(n=>!chapterUnlocked(s,n)).length+' узлов '","group.filter(n=>!chapterUnlocked(s,n)&&(n.requiredChapter??0)===(next.requiredChapter??0)).length+' узлов '")
edit('src/city-tree.ts','<small data-tree-progress></small>','<button class="secondary tree-next" data-tree-next>Следующее усиление</button><small data-tree-progress></small>')
edit('src/city-tree.ts',"if(el.dataset.node&&!this.dragging)","if(el.hasAttribute('data-tree-next')){const n=this.nodes.find(n=>(this.filterBranch==='all'||n.branch===Number(this.filterBranch))&&canBuySkill(this.current,n.id,this.permanent))??this.nodes.find(n=>canBuySkill(this.current,n.id,this.permanent));if(n)this.focusNode(n.id);}if(el.dataset.node&&!this.dragging)")
edit('src/city-main.ts',"import './city-simple.css';","import './city-simple.css';\nimport './city-quality.css';\nimport {HoldService} from './city-hold';\nimport {Departures} from './city-departures';")
edit('src/city-main.ts',"const completions:{pose:VehiclePose;type:number;units:number;at:number}[]=[];","const departures=new Departures(),hold=new HoldService();\nconst crewWork=new Map<number,number>();")
edit('src/city-main.ts',"const before=!!state.run,events:ServiceEvent[]=[];","const previous=state.run&&structuredClone(state.run),before=!!state.run,events:ServiceEvent[]=[];")
edit('src/city-main.ts',"completions.push({pose:paintedTargets.get(event.id)??{x:event.x,y:event.y,angle:event.angle},type:event.type,units:DISTRICTS[event.district].scale,at:now});","const target=previous?.targets.find(t=>t.id===event.id);if(target&&previous)departures.add(target,paintedTargets.get(event.id)??event,event.district,DISTRICTS[event.district].scale,previous.elapsed,stats(state).speed,previous.motionVersion,'crew');")
edit('src/city-main.ts',"showMoney(first.x,first.y,amount,now);}render();","showMoney(first.x,first.y,amount,now,'Бригада');}if(previous&&state.run?.id===previous.id){for(const t of previous.targets){const current=state.run.targets.find(q=>q.id===t.id),pose=paintedTargets.get(t.id);if(current&&pose&&current.hp<t.hp){crewWork.set(t.id,now);fuelEffects.trigger(t.id,t.type,pose,DISTRICTS[previous.district].scale,1-t.hp/t.maxHp,1-current.hp/current.maxHp,false,false);}}}render();")
edit('src/city-main.ts',"if(enabled){if(!pauses.size", "if(enabled){hold.stop();if(!pauses.size")
edit('src/city-main.ts',"completions.length=0;fuelEffects.clear();","departures.clear();crewWork.clear();hold.stop();fuelEffects.clear();")
edit('src/city-main.ts',"amount:string,now:number){const last=floats[0]","amount:string,now:number,label='Готово'){const last=floats[0]")
edit('src/city-main.ts',"text:'Готово · +'+formatMoney(total)","text:label+' · +'+formatMoney(total)")
edit('src/city-main.ts',"const poses=new Map(paintedTargets),targets=state.run.targets,units=","const previous=structuredClone(state.run),poses=new Map(paintedTargets),targets=previous.targets,units=")
edit('src/city-main.ts',"completions.push({pose:pos,type:target.type,units,at:now});","departures.add(target,pos,previous.district,units,previous.elapsed,stats(state).speed,previous.motionVersion);")
edit('src/city-main.ts'," if(completions.length>4)completions.splice(0,completions.length-4);\n",'')
edit('src/city-main.ts',"canvas.addEventListener('pointermove',e=>hover=point(e));canvas.addEventListener('pointerleave',()=>hover=null);canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});hover=point(e);attack(hover.x,hover.y);if(e.pointerType==='touch')hover=null;});",'''let activePointer:number|null=null;
canvas.addEventListener('pointermove',e=>{if(activePointer===null||activePointer===e.pointerId)hover=point(e);});
canvas.addEventListener('pointerleave',()=>{if(activePointer===null)hover=null;});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||activePointer!==null)return;e.preventDefault();canvas.focus({preventScroll:true});activePointer=e.pointerId;canvas.setPointerCapture(e.pointerId);hover=point(e);attack(hover.x,hover.y);hold.begin(performance.now());});
const release=(e:PointerEvent)=>{if(activePointer!==e.pointerId)return;hold.stop();activePointer=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(e.pointerType==='touch')hover=null;};
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',()=>{activePointer=null;hold.stop();});
canvas.addEventListener('keyup',e=>{if(e.code==='Space'||e.key==='Enter')hold.stop();});''')
edit('src/city-main.ts',"if(e.code==='Space'||e.key==='Enter'){e.preventDefault();attack(hover.x,hover.y);}","if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat){attack(hover.x,hover.y);hold.begin(performance.now());}}")
edit('src/city-main.ts',"function draw(now:number){fuelEffects.step", "function draw(now:number){const allowed=!!state.run&&view==='city'&&!!hover&&![...pauses].some(reason=>reason!=='tutorial');if(hold.step(now,allowed)&&hover)attack(hover.x,hover.y);fuelEffects.step")
p=root/'src/city-main.ts';s=p.read_text(encoding='utf-8');a=s.index(' if(completions.length>4)',s.index('function draw(now:'));b=s.index('\n fuelEffects.draw',a)
s=s[:a]+''' const live=state.run?.targets.filter(t=>paintedTargets.has(t.id)).map(t=>({...paintedTargets.get(t.id)!,type:t.type}))??[];
 const ghosts=departures.step(now,[...pauses].some(reason=>reason!=='tutorial'),live),effectPoses=new Map(paintedTargets);
 for(const q of ghosts){if(q.district!==state.district)continue;const {target:t}=q,d=vehicleDimensions(t.type,q.units),im=images[TRANSPORT[t.type].image];effectPoses.set(t.id,t);ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.angle);ctx.globalAlpha=Math.max(0,q.opacity)*.86;ctx.shadowColor='#0005';ctx.shadowBlur=6;ctx.drawImage(im,...d.source,-d.width/2,-d.height/2,d.width,d.height);ctx.restore();if(q.age<950){ctx.save();ctx.font='600 13px Manrope';ctx.textAlign='center';ctx.fillStyle='#cbf0df';ctx.shadowColor='#071c23';ctx.shadowBlur=5;ctx.fillText(q.source==='crew'?'Бригада · готово':'Заправлен',t.x,t.y-d.height/2-12);ctx.restore();}}
 for(const [id,at] of crewWork){const pose=paintedTargets.get(id);if(now-at>850){crewWork.delete(id);continue;}if(pose){ctx.save();ctx.font='600 11px Manrope';ctx.textAlign='center';ctx.fillStyle='#b6e2f7';ctx.shadowColor='#071c23';ctx.shadowBlur=5;ctx.fillText('Бригада',pose.x,pose.y-30);ctx.restore();}}
''' +s[b:];s=s.replace('fuelEffects.draw(ctx,paintedTargets,!fuelMotion)','fuelEffects.draw(ctx,effectPoses,!fuelMotion)');s=s.replace('Нажимай рядом с машиной, пока шкала не заполнится.','Нажми и удерживай рядом с машиной до полной шкалы.');p.write_text(s,encoding='utf-8')
edit('src/city-tutorial-ui.ts','Я Максим. Нажимай рядом с машиной до полной шкалы','Я Максим. Нажми и удерживай рядом с машиной до полной шкалы')
edit('src/city-tutorial-ui.ts','Продолжай попадать по этой цели до полной шкалы.','Удерживай рядом с этой целью до полной шкалы.')
edit('src/city-tutorial-ui.ts','Круг курсора — настоящая область попадания.','Нажми и удерживай для непрерывной заправки: два попадания в секунду. Можно нажимать отдельно. Круг курсора — настоящая область попадания.')
