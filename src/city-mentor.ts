import {mentorPose,mentorTransition,MENTOR_GRID,MENTOR_EYES,type MentorMode} from './city-mentor-model';
export class CityMentor {
 private key='';private started=0;private lastFrame=0;private current=0;private previous=0;private changed=0;private initialized=false;
 private reduced=matchMedia('(prefers-reduced-motion: reduce)');
 constructor(private image:HTMLImageElement,private options:{blocked:()=>boolean}){
  // Stop any utterance left by the previous version; never start narration.
  try{if('speechSynthesis' in window)window.speechSynthesis.cancel();localStorage.removeItem('dream-city-mentor-voice');}catch{}
 }
 step(now:number,force=false){
  if(!force&&now-this.lastFrame<50)return;this.lastFrame=now;
  const modal=document.querySelector<HTMLDialogElement>('dialog[open]'),root=modal??document.querySelector('#city-view');
  const portraits=Array.from(root?.querySelectorAll<HTMLCanvasElement>('[data-mentor-avatar]')??[]).filter(c=>{const r=c.getBoundingClientRect();return !!r.width&&!!r.height&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;});
  const portrait=portraits[0];if(!portrait)return;
  const key=portrait.dataset.mentorKey??'',mode=(portrait.dataset.mentorMode??'explain') as MentorMode,blocked=this.options.blocked();
  if(key!==this.key){this.key=key;this.started=now;}
  const pose=mentorPose(mode,now-this.started,this.reduced.matches,blocked);
  if(!this.initialized){this.current=pose.frame;this.previous=pose.frame;this.initialized=true;}
  else if(pose.frame!==this.current){this.previous=this.current;this.current=pose.frame;this.changed=now;}
  if(!this.image.complete||!this.image.naturalWidth)return;
  const blend=mentorTransition(now-this.changed,this.reduced.matches),w=this.image.naturalWidth/MENTOR_GRID.columns,h=this.image.naturalHeight/MENTOR_GRID.rows,inset=MENTOR_GRID.inset;
  for(const canvas of portraits){const ctx=canvas.getContext('2d');if(!ctx)continue;ctx.clearRect(0,0,canvas.width,canvas.height);
   const draw=(frame:number,alpha:number)=>{ctx.globalAlpha=alpha;ctx.drawImage(this.image,(frame%4)*w+inset,Math.floor(frame/4)*h+inset,w-inset*2,h-inset*2,0,0,canvas.width,canvas.height);};
   if(blend<1&&this.previous!==this.current)draw(this.previous,1);
   draw(this.current,blend<1&&this.previous!==this.current?blend:1);
   if(pose.blink>0&&blend===1){ctx.save();ctx.beginPath();ctx.rect(MENTOR_EYES.x*canvas.width,MENTOR_EYES.y*canvas.height,MENTOR_EYES.width*canvas.width,MENTOR_EYES.height*canvas.height);ctx.clip();draw(2,pose.blink);ctx.restore();}
   ctx.globalAlpha=1;canvas.dataset.mentorFrame=String(this.current);canvas.dataset.mentorBlink=String(pose.blink);canvas.dataset.mentorTalking='false';
  }
 }
}
