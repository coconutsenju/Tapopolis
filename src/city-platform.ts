export interface PortalPlayer {
 getData(keys?:string[]):Promise<Record<string,unknown>>;
 setData(data:Record<string,unknown>,flush?:boolean):Promise<void>;
 isAuthorized():boolean;
}
export interface PortalSDK {
 environment?:{i18n:{lang:string}};
 deviceInfo?:{type:string;isMobile?():boolean;isTablet?():boolean};
 screen?:{fullscreen:{status:string;request():Promise<void>}};
 features:{LoadingAPI:{ready():void};GameplayAPI?:{start():void;stop():void}};
 on(event:string,callback:()=>void):void;
 getPlayer():Promise<PortalPlayer>;
 auth?:{openAuthDialog():Promise<void>};
 serverTime?():number;
 adv?:{showFullscreenAdv?(options:{callbacks:{onOpen():void;onClose(wasShown?:boolean):void;onError(error:unknown):void}}):void;showRewardedVideo(options:{callbacks:{onOpen():void;onRewarded():void;onClose(wasShown?:boolean):void;onError(error:unknown):void}}):void};
}
declare global {interface Window {YaGames?:{init():Promise<PortalSDK>}}}
export class CityPlatform {
 // Filled by the future permanent-purchase resolver; never restored from an ad callback.
 noAds=false;
 sdk:PortalSDK|undefined;private readyRequested=false;private readySent=false;private active=false;private sentActive=false;
 constructor(private pause:(enabled:boolean)=>void){}
 attach(sdk:PortalSDK){this.sdk=sdk;sdk.on('game_api_pause',()=>this.pause(true));sdk.on('game_api_resume',()=>this.pause(false));this.sync();}
 ready(){this.readyRequested=true;this.sync();}
 gameplay(active:boolean){this.active=active;this.sync();}
 mobileFullscreen(){const sdk=this.sdk;if(!sdk?.screen?.fullscreen||!['mobile','tablet'].includes(sdk.deviceInfo?.type??'')||sdk.screen.fullscreen.status==='on')return;try{void sdk.screen.fullscreen.request().catch(()=>{});}catch{}}
 private sync(){const sdk=this.sdk;if(!sdk)return;if(this.readyRequested&&!this.readySent){sdk.features.LoadingAPI.ready();this.readySent=true;}if(this.readySent&&this.active!==this.sentActive){if(this.active)sdk.features.GameplayAPI?.start();else sdk.features.GameplayAPI?.stop();this.sentActive=this.active;}}
}
export async function loadPortal(hostname=location.hostname):Promise<PortalSDK|null>{
 if(['localhost','127.0.0.1','::1','[::1]'].includes(hostname)&&!window.YaGames)return null;
 if(!window.YaGames)await new Promise<void>((resolve,reject)=>{
  const script=document.createElement('script');script.src='/sdk.js';script.async=true;let timeout:number;
  const finish=(error?:Error)=>{clearTimeout(timeout);script.onload=script.onerror=null;if(error)reject(error);else resolve();};
  script.onload=()=>finish();script.onerror=()=>finish(Error('SDK unavailable'));timeout=window.setTimeout(()=>finish(Error('SDK timeout')),10000);document.head.append(script);
 });
 if(!window.YaGames)throw Error('SDK unavailable');let timeout:number;try{return await Promise.race([window.YaGames.init(),new Promise<PortalSDK>((_,reject)=>{timeout=window.setTimeout(()=>reject(Error('SDK init timeout')),10000);})]);}finally{clearTimeout(timeout!);}
}
