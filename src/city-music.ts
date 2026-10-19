export const MUSIC_FILE='holizna-chills.mp3';
export const MUSIC_DEFAULT_VOLUME=.08;
// One Web Audio buffer; no HTML media session. Resume at the saved playhead.
export class CityMusic {
 private gain:GainNode;private buffer:AudioBuffer|undefined;private source:AudioBufferSourceNode|undefined;
 private enabled=false;private blocked=true;private unlocked=false;private volume=MUSIC_DEFAULT_VOLUME;
 private loading=false;private failed=false;private resuming=false;private offset=0;private startedAt=0;
 constructor(private audio:AudioContext,private url:string,private options:{load?:(url:string)=>Promise<ArrayBuffer>;onError?:()=>void}={}){
  this.gain=audio.createGain();this.gain.gain.setValueAtTime(0,audio.currentTime);this.gain.connect(audio.destination);
 }
 private wanted(){return this.enabled&&!this.blocked&&this.unlocked&&this.volume>0;}
 private fade(seconds:number){const now=this.audio.currentTime,param=this.gain.gain;if(typeof param.cancelAndHoldAtTime==='function')param.cancelAndHoldAtTime(now);else{param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);}param.linearRampToValueAtTime(this.volume,now+seconds);}
 update(enabled:boolean,blocked:boolean,volume:number){
  const changed=this.enabled!==enabled||this.blocked!==blocked||this.volume!==volume;
  this.enabled=enabled;this.blocked=blocked;this.volume=Number.isFinite(volume)?Math.min(1,Math.max(0,volume)):MUSIC_DEFAULT_VOLUME;
  if(!this.wanted()){this.stop();return;}
  if(this.source){if(changed)this.fade(.12);return;}this.start();
 }
 // Resume synchronously inside a user gesture, before fetching or decoding.
 unlock(){const first=!this.unlocked;this.unlocked=true;if(!this.wanted())return;if(first||this.audio.state==='suspended')try{void this.audio.resume().then(()=>{if(this.wanted())this.start();}).catch(()=>{});}catch{}this.start();}
 private start(){
  if(!this.wanted()||this.source||this.failed)return;
  if(!this.buffer){if(this.loading)return;this.loading=true;const load=this.options.load??(async(url:string)=>{const r=await fetch(url);if(!r.ok)throw Error('Music unavailable');return r.arrayBuffer();});
   void load(this.url).then(bytes=>this.audio.decodeAudioData(bytes)).then(buffer=>{this.buffer=buffer;this.loading=false;if(this.wanted())this.start();}).catch(()=>{this.loading=false;this.failed=true;this.options.onError?.();});return;
  }
  if(this.audio.state!=='running'){if(this.audio.state==='suspended'&&!this.resuming){this.resuming=true;try{void this.audio.resume().then(()=>{this.resuming=false;if(this.audio.state==='running'&&this.wanted())this.start();}).catch(()=>{this.resuming=false;});}catch{this.resuming=false;}}return;}
  try{const source=this.audio.createBufferSource();source.buffer=this.buffer;source.loop=true;source.connect(this.gain);this.gain.gain.setValueAtTime(0,this.audio.currentTime);source.start(0,this.offset);this.source=source;this.startedAt=this.audio.currentTime;this.fade(.18);}catch{this.failed=true;this.options.onError?.();}
 }
 private stop(){const source=this.source;this.source=undefined;if(source){this.offset=(this.offset+Math.max(0,this.audio.currentTime-this.startedAt))%this.buffer!.duration;try{source.stop();source.disconnect();}catch{}}this.gain.gain.cancelScheduledValues(this.audio.currentTime);this.gain.gain.setValueAtTime(0,this.audio.currentTime);}
}
