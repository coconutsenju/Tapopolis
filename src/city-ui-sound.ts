export const UI_SOUND_FILES={tab:'ui-tab-v1.wav',purchase:'ui-purchase-v1.wav',unlock:'ui-unlock-v1.wav',start:'ui-start-v1.wav'} as const;
export type UISoundKind=keyof typeof UI_SOUND_FILES;
const PRIORITY:Record<UISoundKind,number>={tab:0,start:1,purchase:2,unlock:3};
export function audioVolume(value:string|null,fallback:number){if(value===null||value.trim()==='')return fallback;const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;}
// Pausing the field must not silence deliberate actions in menus and previews.
export function uiAudioBlocked(reasons:Iterable<string>,hidden=false){return hidden||Array.from(reasons).some(r=>!['menu','dialog','tutorial','manual'].includes(r));}
export interface SoundTimers {set(fn:()=>void,ms:number):unknown;clear(id:unknown):void}
const timers:SoundTimers={set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id as ReturnType<typeof setTimeout>)};
export class UISound {
 readonly ready:Promise<void>;
 private buffers=new Map<UISoundKind,AudioBuffer>();
 private enabled=false;private blocked=false;private volume=.2;
 private pending:UISoundKind|undefined;private timer:unknown;private epoch=0;private nextAt=-Infinity;
 private resume:Promise<void>=Promise.resolve();
 private voices=new Set<{source:AudioBufferSourceNode;gain:GainNode}>();
 constructor(private audio:AudioContext,clips:Promise<Record<UISoundKind,ArrayBuffer>>,private clock:SoundTimers=timers){
  this.ready=clips.then(async bytes=>{const decoded=await Promise.all((Object.keys(UI_SOUND_FILES) as UISoundKind[]).map(async kind=>[kind,await audio.decodeAudioData(bytes[kind].slice(0))] as const));for(const [kind,buffer] of decoded)this.buffers.set(kind,buffer);});void this.ready.catch(()=>{});
 }
 setEnabled(enabled:boolean){this.enabled=enabled;if(!enabled)this.stop();}
 setBlocked(blocked:boolean){this.blocked=blocked;if(blocked)this.stop();}
 setVolume(volume:number){this.volume=Number.isFinite(volume)?Math.min(1,Math.max(0,volume)):.2;if(!this.volume)this.stop();}
 request(kind:UISoundKind){
  if(!this.enabled||this.blocked||!this.volume||this.audio.currentTime<this.nextAt)return false;
  // Unlock Web Audio inside the user gesture, before the batching timer fires.
  try{this.resume=this.audio.resume();void this.resume.catch(()=>{});}catch{return false;}
  if(!this.pending||PRIORITY[kind]>PRIORITY[this.pending])this.pending=kind;
  if(this.timer===undefined){const at=Date.now();this.timer=this.clock.set(()=>{this.timer=undefined;const selected=this.pending;this.pending=undefined;if(selected)void this.play(selected,this.epoch,at);},24);}
  return true;
 }
 private async play(kind:UISoundKind,epoch:number,at:number){
  try{await Promise.all([this.ready,this.resume]);}catch{return;}
  if(epoch!==this.epoch||!this.enabled||this.blocked||!this.volume||Date.now()-at>350)return;
  const t=this.audio.currentTime;if(t<this.nextAt)return;
  this.nextAt=t+.14;
  try{
  // Single foreground cue. A tiny fade replaces any tail instead of stacking it.
  for(const voice of this.voices){voice.gain.gain.cancelAndHoldAtTime(t);voice.gain.gain.linearRampToValueAtTime(0,t+.012);voice.source.stop(t+.014);}
  const source=this.audio.createBufferSource(),gain=this.audio.createGain();source.buffer=this.buffers.get(kind)!;
  gain.gain.setValueAtTime(this.volume,t);source.connect(gain).connect(this.audio.destination);
  const voice={source,gain};this.voices.add(voice);source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(t+.015);
  }catch{this.stop();}
 }
 stop(){this.epoch++;if(this.timer!==undefined)this.clock.clear(this.timer);this.timer=undefined;this.pending=undefined;for(const v of this.voices){v.gain.gain.cancelScheduledValues(this.audio.currentTime);v.gain.gain.setValueAtTime(0,this.audio.currentTime);v.source.stop();v.source.disconnect();v.gain.disconnect();}this.voices.clear();this.nextAt=-Infinity;}
}
