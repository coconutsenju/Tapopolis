import {translateText} from './city-i18n';
import {vehicleDimensions,type VehiclePose} from './city-render';

interface Pour {
 id:number;type:number;pose:VehiclePose;units:number;started:number;until:number;
 from:number;to:number;fillStarted:number;critical:boolean;
 tiltStarted:number;tiltFrom:number;stopAt:number;
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>1-Math.pow(1-clamp(n),3);
const smooth=(n:number)=>{const t=clamp(n);return t*t*t*(t*(6*t-15)+10);};
const REST=.04,TILT=1.94,TILT_MS=460,RETURN_MS=480;
function canAngle(p:Pour,time:number){
 const tipping=p.tiltFrom+(TILT-p.tiltFrom)*smooth((Math.min(time,p.stopAt)-p.tiltStarted)/TILT_MS);
 return time<=p.stopAt?tipping:tipping+(REST-tipping)*smooth((time-p.stopAt)/RETURN_MS);
}

// Presentation only: every pour is attached to the serviced vehicle. Nothing
// here changes the hit radius, work, timer, rewards or persistent state.
export class FuelEffects {
 private pours=new Map<number,Pour>();private activeCan=0;private time=0;private previous:number|null=null;
 private can:HTMLImageElement|null=null;
 setCan(image:HTMLImageElement){this.can=image;}
 clear(){this.pours.clear();this.activeCan=0;this.previous=null;this.time=0;}
 step(now:number,paused:boolean){if(this.previous!==null&&!paused)this.time+=Math.min(80,Math.max(0,now-this.previous));this.previous=now;}
 trigger(id:number,type:number,pose:VehiclePose,units:number,from:number,to:number,critical:boolean,showCan=true){
  if(showCan)this.activeCan=id;
  const old=this.pours.get(id),active=old&&old.until>this.time;
  const displayed=active?old.from+(old.to-old.from)*ease((this.time-old.fillStarted)/110):clamp(from);
  const returning=active&&this.time>old.stopAt;
  this.pours.set(id,{id,type,pose,units,started:active?old.started:this.time,until:this.time+900+RETURN_MS,from:displayed,to:clamp(to),fillStarted:this.time,critical,
   tiltStarted:active&&!returning?old.tiltStarted:this.time,tiltFrom:active?(returning?canAngle(old,this.time):old.tiltFrom):REST,stopAt:this.time+900});
 }
 fill(id:number,actual:number){const p=this.pours.get(id);return p?p.from+(Math.max(p.to,actual)-p.from)*ease((this.time-p.fillStarted)/110):actual;}
 draw(ctx:CanvasRenderingContext2D,poses:ReadonlyMap<number,VehiclePose>,reducedMotion:boolean){
  for(const [id,p] of this.pours){if(this.time>p.until){this.pours.delete(id);continue;}if(id!==this.activeCan)continue;const live=poses.get(id);if(live)p.pose=live;
   const d=vehicleDimensions(p.type,p.units,p.pose.role),c=Math.cos(p.pose.angle),s=Math.sin(p.pose.angle);
   const localX=-d.width*.28,localY=-d.height*.42;
   const port={x:p.pose.x+localX*c-localY*s,y:p.pose.y+localX*s+localY*c};
   const age=this.time-p.started,left=p.until-this.time,alpha=smooth(age/100)*smooth(left/180),size=Math.max(.8,Math.min(1.1,d.width/85));
   ctx.save();ctx.globalAlpha=alpha;ctx.translate(port.x,port.y);ctx.scale(size,size);
   this.pour(ctx,p,reducedMotion);
   if(!live&&p.to>=1){ctx.font='600 10px Manrope';ctx.textAlign='center';ctx.fillStyle='#cce8b1';ctx.shadowColor='#071623';ctx.shadowBlur=5;ctx.fillText(translateText('Бак полон'),0,24);}
   ctx.restore();
  }
 }
 private pour(ctx:CanvasRenderingContext2D,p:Pour,reduced:boolean){
  if(!this.can?.complete||!this.can.naturalWidth)return;
  const age=this.time-p.started,phase=reduced?0:age/1000,angle=reduced?TILT:canAngle(p,this.time);
  const flow=smooth((angle-1.05)/.35)*(1-smooth((this.time-p.stopAt)/140));
  // The handle is the pivot. These landmarks are measured on the unmodified
  // 1145×1374 sprite: handle (545,175), mouth centre (1056,135).
  const imageScale=54/1145,mouthLocal={x:(1056-545)*imageScale,y:(135-175)*imageScale};
  const c=Math.cos(angle),s=Math.sin(angle);
  const finalC=Math.cos(TILT),finalS=Math.sin(TILT);
  const pivot={x:-3-(mouthLocal.x*finalC-mouthLocal.y*finalS),y:-24-(mouthLocal.x*finalS+mouthLocal.y*finalC)};
  const mouth={x:pivot.x+mouthLocal.x*c-mouthLocal.y*s,y:pivot.y+mouthLocal.x*s+mouthLocal.y*c};
  const direction={x:Math.cos(angle-Math.PI/4),y:Math.sin(angle-Math.PI/4)};
  ctx.save();ctx.translate(pivot.x,pivot.y);ctx.rotate(angle);ctx.shadowColor='#02080c8c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
  ctx.drawImage(this.can,-545*imageScale,-175*imageScale,1145*imageScale,1374*imageScale);ctx.restore();
  // A continuous curved jet starts exactly at the rotated open mouth. Its
  // first tangent follows the neck; gravity bends the rest toward the inlet.
  ctx.save();ctx.globalAlpha*=flow;
  const sway=reduced?0:Math.sin(phase*12)*.35,cp1={x:mouth.x+direction.x*8,y:mouth.y+direction.y*8},cp2={x:sway,y:-8};
  const width=(p.critical?2.3:1.8)*(.82+.18*flow);
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(mouth.x,mouth.y);ctx.bezierCurveTo(cp1.x,cp1.y,cp2.x,cp2.y,0,-1);
  ctx.strokeStyle='#86643182';ctx.lineWidth=width+1;ctx.stroke();ctx.strokeStyle='#dfbd73db';ctx.lineWidth=width;ctx.stroke();ctx.strokeStyle='#fff0bd9c';ctx.lineWidth=.65;ctx.stroke();
  if(!reduced)for(let i=0;i<5;i++){
   const t=(phase*2.3+i/5)%1,u=1-t,x=u*u*u*mouth.x+3*u*u*t*cp1.x+3*u*t*t*cp2.x,y=u*u*u*mouth.y+3*u*u*t*cp1.y+3*u*t*t*cp2.y-t*t*t;
   ctx.fillStyle='#f5dda488';ctx.beginPath();ctx.ellipse(x,y,.55,1.2,0,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#08141ce0';ctx.beginPath();ctx.ellipse(0,1,4,2.3,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#a2b1b28c';ctx.lineWidth=.7;ctx.stroke();
  ctx.strokeStyle='#dfc28e8c';ctx.lineWidth=.6;ctx.beginPath();ctx.ellipse(0,0,1.8+(reduced?0:(phase*2)%1)*2,.8,0,0,Math.PI*2);ctx.stroke();
  if(!reduced)for(let i=0;i<3;i++){const f=(phase*2+i/3)%1,a=i*2.4;ctx.fillStyle='#e9ce9680';ctx.beginPath();ctx.ellipse(Math.cos(a)*f*4,-Math.sin(Math.PI*f)*3,.5,.8,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 gauge(ctx:CanvasRenderingContext2D,id:number,x:number,y:number,width:number,actual:number,rare:boolean,reduced:boolean){
  const level=clamp(this.fill(id,actual)),height=11;
  ctx.save();ctx.translate(x-width/2,y);ctx.fillStyle='#0c1e27ed';ctx.beginPath();ctx.roundRect(0,0,width,height,3);ctx.fill();
  ctx.save();ctx.beginPath();ctx.roundRect(1.5,1.5,width-3,height-3,2);ctx.clip();
  const gradient=ctx.createLinearGradient(0,0,0,height);gradient.addColorStop(0,rare?'#ffe7aa':'#ecd79c');gradient.addColorStop(.5,rare?'#e8bb65':'#c8a459');gradient.addColorStop(1,'#92712c');ctx.fillStyle=gradient;
  const edge=1.5+level*(width-3);ctx.beginPath();ctx.moveTo(1.5,1.5);ctx.lineTo(edge,1.5);for(let yy=1.5;yy<height;yy+=1)ctx.lineTo(edge+(!reduced&&level>0&&level<1?Math.sin(yy*.85+this.time*.013)*1.2:0),yy);ctx.lineTo(1.5,height);ctx.closePath();if(level>0)ctx.fill();
  ctx.fillStyle='#fff8d94a';if(level>.1)ctx.fillRect(2,2,Math.max(0,edge-4),1.3);ctx.restore();
  ctx.strokeStyle='#bdccbf69';ctx.lineWidth=.8;ctx.beginPath();ctx.roundRect(0,0,width,height,3);ctx.stroke();
  ctx.fillStyle='#a5b4ad';ctx.beginPath();ctx.roundRect(width*.42,-2,width*.16,2,1);ctx.fill();
  ctx.restore();
 }
}
