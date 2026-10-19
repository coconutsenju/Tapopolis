import type {PortalPlayer} from './city-platform';
export const CITY_CLOUD_KEY='dreamCityProgressV2';
export class CloudProgress {
 private base:string|null=null;private pending:string|null=null;private busy=false;private enabled=false;
 constructor(private player:PortalPlayer,private storedBase:string|null,private callbacks:{saved:(raw:string)=>void;conflict:(remote:unknown)=>void;failed:()=>void}){}
 async read(){const remote=(await this.player.getData([CITY_CLOUD_KEY]))[CITY_CLOUD_KEY];this.base=remote===undefined?null:JSON.stringify(remote);return {remote,unchanged:this.base===this.storedBase};}
 accept(remote:unknown){this.base=remote===undefined?null:JSON.stringify(remote);this.enabled=true;}
 queue(raw:string){this.pending=raw;}
 async flush(){
  if(!this.enabled||this.busy||!this.pending)return;this.busy=true;
  try{
   const remote=(await this.player.getData([CITY_CLOUD_KEY]))[CITY_CLOUD_KEY],raw=remote===undefined?null:JSON.stringify(remote);
   if(raw!==this.base){this.enabled=false;this.callbacks.conflict(remote);return;}
   const writing=this.pending;await this.player.setData({[CITY_CLOUD_KEY]:JSON.parse(writing)},true);this.base=writing;if(this.pending===writing)this.pending=null;this.callbacks.saved(writing);
  }catch{this.callbacks.failed();}finally{this.busy=false;}
 }
 get waiting(){return this.pending!==null;}
}
