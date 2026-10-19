from pathlib import Path
def edit(a,b):
 p=Path('src/city-main.ts');s=p.read_text(encoding='utf-8');assert a in s,a[:80];p.write_text(s.replace(a,b,1),encoding='utf-8')
edit("import {passportMarkup}","import {CityPlatform,loadPortal,type PortalPlayer} from './city-platform';\nimport {CloudProgress} from './city-cloud';\nimport {passportMarkup}")
edit("const pauses=new Set(['loading']);", "const localHost=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname);\nconst pauses=new Set(['loading',...(localHost?[]:['portal-loading'])]);let platformUsable=localHost,cloud:CloudProgress|undefined,cloudPending=false,portalPlayer:PortalPlayer|undefined;const platform=new CityPlatform(enabled=>setPause('platform',enabled));")
edit('stamp=now;state=session.state;if(events.length)',"stamp=now;state=session.state;cloud?.queue(JSON.stringify(state));if(events.length)")
edit('function render(){const frozen=',"function render(){platform.gameplay(!!state.run&&view==='city'&&![...pauses].some(reason=>reason!=='tutorial'));const frozen=")
edit("disabled=!artReady||pauses.has('storage');", "disabled=!artReady||pauses.has('storage')||pauses.has('portal-loading')||cloudPending;")
edit("artReady=true;ensureTutorialTarget(true);", "artReady=true;if(platformUsable)platform.ready();ensureTutorialTarget(true);")
edit("if(!artReady)return;prepareSound();", "if(!artReady||!platformUsable||cloudPending)return;prepareSound();")
edit("async function loadArt(retry=false)",'''function cloudCopy(raw:unknown){try{const disk=new Map([[CITY_KEY,JSON.stringify(raw)]]),copy=citySession({getItem:k=>disk.get(k)??null,setItem:(k,v)=>{disk.set(k,v);}}).state;return copy;}catch{return null;}}
function cloudConflict(remote:unknown){
 cloudPending=true;setPause('cloud-conflict',true);const copy=cloudCopy(remote),local=state;
 showDialog(`<span class="eyebrow">ПРОГРЕСС НА ДВУХ УСТРОЙСТВАХ</span><h2>Какой город продолжим?</h2><p>Копии отличаются. Обе сохранятся в резерве на этом устройстве.</p><div class="cloud-copies"><button id="cloud-local" class="secondary"><b>Этот город</b><span>Глава ${local.prestige.count+1} · ${local.runs} смен · ${formatMoney(local.lifetimeEarned)} ₽ заработано</span></button>${copy?`<button id="cloud-remote" class="secondary"><b>Город из облака</b><span>Глава ${copy.prestige.count+1} · ${copy.runs} смен · ${formatMoney(copy.lifetimeEarned)} ₽ заработано</span></button>`:'<p>Облачная копия повреждена. Твой город на устройстве сохранён.</p>'}</div>`);
 (dialog.querySelector('.dialog-close') as HTMLElement).hidden=true;
 const choose=(useRemote:boolean)=>{try{
  const at=Date.now();localStorage.setItem(CITY_KEY+'-cloud-local-backup-'+at,JSON.stringify(state));if(remote!==undefined)localStorage.setItem(CITY_KEY+'-cloud-remote-backup-'+at,JSON.stringify(remote));
  if(useRemote&&copy){localStorage.setItem(CITY_KEY,JSON.stringify(copy));session=citySession(localStorage);session.transact(s=>settleGarages(s,Date.now(),true));state=session.state;lastSummary=state.summary?.id??0;departures.clear();fuelEffects.clear();}
  cloud?.accept(remote);cloud?.queue(JSON.stringify(state));cloudPending=false;setPause('cloud-conflict',false);(dialog.querySelector('.dialog-close') as HTMLElement).hidden=false;dialog.close();finishPortalLoading();navigate('city');toast('Город выбран. Резервные копии сохранены.');void cloud?.flush();
 }catch{toast('Не удалось записать резервную копию. Выбор пока не применён.');}};
 $('cloud-local').onclick=()=>choose(false);if(copy)$('cloud-remote').onclick=()=>choose(true);
}
function finishPortalLoading(){platformUsable=true;setPause('portal-loading',false);if(artReady)platform.ready();}
async function connectCloud(){
 const sdk=platform.sdk;if(!sdk)return;
 try{
  portalPlayer=await sdk.getPlayer();cloud=new CloudProgress(portalPlayer,localStorage.getItem('dream-city-cloud-base'),{
   saved:raw=>{try{localStorage.setItem('dream-city-cloud-base',raw);}catch{}$('save-status').textContent='Прогресс сохранён на устройстве и в облаке';},
   failed:()=>{$('save-status').textContent='Сохранено на устройстве · облако повторим при подключении';},conflict:cloudConflict});
  const {remote,unchanged}=await cloud.read();
  if(remote!==undefined&&!unchanged&&JSON.stringify(remote)!==JSON.stringify(state)){const copy=cloudCopy(remote);if(copy&&state.runs===0&&state.cash==='0'&&state.prestige.count===0&&!state.run){
   localStorage.setItem(CITY_KEY+'-before-cloud-backup',JSON.stringify(state));localStorage.setItem(CITY_KEY,JSON.stringify(copy));session=citySession(localStorage);session.transact(s=>settleGarages(s,Date.now(),true));state=session.state;lastSummary=state.summary?.id??0;
  }else{cloudConflict(remote);return;}}
  cloud.accept(remote);cloud.queue(JSON.stringify(state));finishPortalLoading();void cloud.flush();
  $('cloud-sign-in').hidden=portalPlayer.isAuthorized();
 }catch{$('save-status').textContent='Прогресс на устройстве · облако пока недоступно';finishPortalLoading();}
}
const cloudSettings=document.createElement('div');cloudSettings.className='cloud-settings';cloudSettings.innerHTML='<p>Вход в Яндекс позволяет продолжать свой город на других устройствах.</p><button id="cloud-sign-in" class="secondary" hidden>Войти и сохранить город</button><button id="cloud-retry" class="secondary" hidden>Повторить подключение облака</button>';$('menu-settings-buttons').after(cloudSettings);
$('cloud-sign-in').onclick=async()=>{if(!platform.sdk?.auth)return;setPause('cloud-auth',true);try{await platform.sdk.auth.openAuthDialog();cloud=undefined;await connectCloud();}catch{toast('Можно продолжить без входа. Город сохранён на устройстве.');}finally{setPause('cloud-auth',false);}};
$('cloud-retry').onclick=async()=>{setPause('portal-loading',true);try{if(!platform.sdk){const sdk=await loadPortal();if(sdk)platform.attach(sdk);}await connectCloud();}catch{finishPortalLoading();toast('Подключение пока недоступно. Прогресс сохранён на устройстве.');}};
dialog.addEventListener('cancel',e=>{if(cloudPending)e.preventDefault();});
setInterval(()=>{if(!cloudPending)void cloud?.flush();},5000);
window.addEventListener('pagehide',()=>{cloud?.queue(JSON.stringify(state));void cloud?.flush();});
async function initializePortal(){if(localHost)return;try{const sdk=await loadPortal();if(sdk){platform.attach(sdk);$('cloud-retry').hidden=false;await connectCloud();}}catch{$('save-status').textContent='Сохранено на устройстве · портал пока недоступен';$('cloud-retry').hidden=false;finishPortalLoading();}}
async function loadArt(retry=false)''')
edit("void loadArt();", "void loadArt();void initializePortal();")
