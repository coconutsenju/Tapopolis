export type MentorMode='explain'|'point'|'approve';
export const MENTOR_GRID={columns:4,rows:3,inset:8};
export const MENTOR_TRANSITION_MS=650;
export const MENTOR_EYES={x:.43,y:.21,width:.26,height:.065};
const escape=(v:string)=>v.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function mentorDialogue(key:string,mode:MentorMode,title:string,body:string,heading:2|3=3){return `<div class="mentor-dialogue"><div class="mentor-portrait"><canvas data-mentor-avatar data-mentor-key="${escape(key)}" data-mentor-mode="${mode}" width="208" height="208" role="img" aria-label="Максим — диспетчер"></canvas><span>Максим<small>Диспетчер</small></span></div><div class="mentor-bubble"><h${heading}>${escape(title)}</h${heading}><p>${escape(body)}</p></div></div>`;}
export function mentorIntro(key:string,title:string,body:string,mode:MentorMode='explain'){return `<section class="mentor-info">${mentorDialogue(key,mode,title,body,2)}</section>`;}
export function mentorPose(mode:MentorMode,elapsed:number,reduced=false,paused=false){
 const frame=mode==='point'?9:mode==='approve'?10:0,phase=Math.max(0,elapsed)%6500;
 const blink=frame===0&&!paused&&!reduced&&phase>=6000&&phase<6320?Math.sin(Math.PI*(phase-6000)/320):0;
 return {frame,blink,dy:0};
}
export function mentorTransition(elapsed:number,reduced=false){if(reduced)return 1;const t=Math.min(1,Math.max(0,elapsed)/MENTOR_TRANSITION_MS);return t*t*(3-2*t);}
