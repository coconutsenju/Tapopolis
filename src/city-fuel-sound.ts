// Real CC0 bottle-pouring excerpts. Let a pour continue through rapid hits.
export class FuelSound {
 private volume=.35;
 setVolume(value:number){this.volume=Math.min(1,Math.max(0,value));}
 readonly ready:Promise<void>;private buffers:AudioBuffer[]=[];private nextPourAt=-Infinity;private next=0;
 private voices=new Set<{source:AudioBufferSourceNode;gain:GainNode}>();
 constructor(private audio:AudioContext,bytes:Promise<ArrayBuffer|ArrayBuffer[]>){this.ready=bytes.then(async data=>{this.buffers=await Promise.all((Array.isArray(data)?data:[data]).map(b=>audio.decodeAudioData(b.slice(0))));});void this.ready.catch(()=>{});}
 play(){if(!this.buffers.length)return false;const t=this.audio.currentTime;if(t<this.nextPourAt)return true;
  for(const voice of this.voices){voice.gain.gain.cancelAndHoldAtTime(t);voice.gain.gain.linearRampToValueAtTime(0,t+.085);voice.source.stop(t+.09);}
  const source=this.audio.createBufferSource(),gain=this.audio.createGain();source.buffer=this.buffers[this.next++%this.buffers.length];source.playbackRate.value=1;this.nextPourAt=t+Math.max(.2,source.buffer.duration-.12);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.55*this.volume,t+.025);source.connect(gain).connect(this.audio.destination);
  const voice={source,gain};this.voices.add(voice);source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(t);return true;
 }
 stop(){for(const v of this.voices){v.gain.gain.cancelScheduledValues(this.audio.currentTime);v.gain.gain.setValueAtTime(0,this.audio.currentTime);v.source.stop();v.source.disconnect();v.gain.disconnect();}this.voices.clear();this.nextPourAt=-Infinity;}
}
