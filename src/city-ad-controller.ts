import type {PortalSDK} from './city-platform';
import type {AdPlacement} from './city-ads-model';
export interface AdHooks {requested?(placement:AdPlacement):void;shown?(placement:AdPlacement):void}
// One controller owns both SDK formats. Its callbacks release only its pause.
export class AdController {
 private running=false;
 constructor(private pause:(paused:boolean)=>void,private hooks:AdHooks={}){}
 get busy(){return this.running;}
 show(sdk:PortalSDK,reward:()=>boolean,closed:(received:boolean,error:boolean)=>void,placement:'shift'|'offline'='shift'){return this.request(sdk,placement,reward,closed);}
 showFullscreen(sdk:PortalSDK,closed:(shown:boolean,error:boolean)=>void){return this.request(sdk,'fullscreen',()=>false,closed);}
 private request(sdk:PortalSDK,placement:AdPlacement,reward:()=>boolean,closed:(result:boolean,error:boolean)=>void){
  if(this.running||!sdk.adv||placement==='fullscreen'&&!sdk.adv.showFullscreenAdv)return false;
  this.running=true;let ended=false,seen=false,shown=false,received=false,rewardError=false;
  const markShown=()=>{if(shown||ended)return;shown=true;try{this.hooks.shown?.(placement);}catch{rewardError=true;}};
  const finish=(error=false)=>{if(ended)return;ended=true;this.running=false;this.pause(false);closed(placement==='fullscreen'?shown:received,error||rewardError);};
  const callbacks={onOpen:()=>{if(!ended){markShown();this.pause(true);}},onClose:(wasShown?:boolean)=>{if(wasShown)markShown();finish();},onError:(_error:unknown)=>finish(true)};
  this.pause(true);
  try{this.hooks.requested?.(placement);if(placement==='fullscreen')sdk.adv.showFullscreenAdv!({callbacks});else sdk.adv.showRewardedVideo({callbacks:{...callbacks,onRewarded:()=>{if(ended||seen)return;seen=true;markShown();try{received=reward();}catch{rewardError=true;}}}});}catch{finish(true);}
  return true;
 }
}
