import Decimal from 'decimal.js';
import {transportPosition} from './city-motion';
Decimal.set({precision:40});
export const CITY={width:1000,height:600,duration:120000,prestigeThreshold:5000};
export const TRANSPORT=[
 {id:'car',name:'Легковой',hp:4,reward:25,sprite:0},
 {id:'taxi',name:'Такси',hp:6,reward:45,sprite:1},
 {id:'van',name:'Фургон',hp:10,reward:95,sprite:2},
 {id:'bus',name:'Автобус',hp:18,reward:210,sprite:3},
 {id:'truck',name:'Грузовик',hp:25,reward:340,sprite:4},
 {id:'boat',name:'Катер',hp:16,reward:280,sprite:5},
 {id:'plane',name:'Самолёт',hp:32,reward:650,sprite:6}
] as const;
export type VehicleId=typeof TRANSPORT[number]['id'];
export const DISTRICTS=[
 {id:0,name:'Жилой квартал',subtitle:'Первый район твоей истории',unlock:0,types:[0,0,1,1,2]},
 {id:1,name:'Деловой центр',subtitle:'Плотный поток и большие задачи',unlock:1800,types:[0,1,2,3,3,4]},
 {id:2,name:'Набережная',subtitle:'Город встречается с водой',unlock:4500,types:[1,2,3,4,5,5]},
 {id:3,name:'Воздушный коридор',subtitle:'Новый уровень городской логистики',unlock:9000,types:[1,3,4,5,6,6]}
];
export type SkillId='power'|'critical'|'profit'|'radius'|'chain'|'impulse'|'auto'|'express'|'brigade';
export const SKILLS:{id:SkillId;name:string;branch:number;cost:number;max:number;requires?:[SkillId,number];description:string}[]=[
 {id:'power',name:'Сила клика',branch:0,cost:80,max:10,description:'+1 единица работы каждой цели за клик.'},
 {id:'critical',name:'Точный сервис',branch:0,cost:260,max:5,requires:['power',2],description:'+5% шанс удвоить силу клика.'},
 {id:'profit',name:'Репутация',branch:0,cost:400,max:5,requires:['critical',1],description:'+12% рублей за завершённые задачи.'},
 {id:'radius',name:'Область действия',branch:1,cost:110,max:6,description:'+18 к радиусу. Одним кликом — больше целей.'},
 {id:'chain',name:'Цепной сервис',branch:1,cost:340,max:3,requires:['radius',2],description:'Дополнительная соседняя цель получает половину силы клика.'},
 {id:'impulse',name:'Сервисный импульс',branch:1,cost:850,max:1,requires:['chain',1],description:'Способность: широкая волна выполняет 6 единиц работы. Перезарядка 25 сек.'},
 {id:'auto',name:'Помощник',branch:2,cost:160,max:4,description:'Автоматически выполняет 1 единицу работы каждые 4 сек. Каждый уровень добавляет 1 единицу.'},
 {id:'express',name:'Экспресс',branch:2,cost:500,max:1,requires:['power',2],description:'Способность: сила клика ×2 на 10 сек. Перезарядка 35 сек.'},
 {id:'brigade',name:'Бригада',branch:2,cost:1100,max:1,requires:['auto',2],description:'Способность: 10 секунд выполняет работу по 3 целям каждую секунду. Перезарядка 40 сек.'}
];
export const PERKS=[
 {id:'force',name:'Опытная рука',description:'+1 к стартовой силе за уровень.',max:5},
 {id:'flow',name:'Городская сеть',description:'+1 цель одновременно за уровень.',max:4},
 {id:'cooldown',name:'Слаженная команда',description:'−2 секунды перезарядки способностей за уровень.',max:5}
] as const;
export type PerkId=typeof PERKS[number]['id'];
export type Ability='impulse'|'express'|'brigade';
export interface Target{id:number;type:number;x:number;y:number;angle:number;bornAt:number;offset:number;variant:number;hp:number;maxHp:number;expiresAt:number}
export interface Run{id:number;district:number;seed:number;elapsed:number;earned:string;served:number;missed:number;clicks:number;targets:Target[];nextTarget:number;spawnAt:number;autoAt:number;brigadeAt:number;boostUntil:number;brigadeUntil:number;cooldowns:Record<Ability,number>}
export interface Summary{id:number;district:number;earned:string;served:number;missed:number;clicks:number;duration:number;early:boolean}
export interface CityState{version:1;revision:number;cash:string;campaignEarned:string;lifetimeEarned:string;runs:number;nextRun:number;district:number;skills:Record<SkillId,number>;mastery:Record<VehicleId,number>;prestige:{points:number;total:number;count:number;perks:Record<PerkId,number>};run:Run|null;summary:Summary|null;lastClaimedRun:number}
export const decimal=(value:Decimal.Value)=>new Decimal(value);
export function createCity():CityState {return {version:1,revision:0,cash:'0',campaignEarned:'0',lifetimeEarned:'0',runs:0,nextRun:1,district:0,skills:Object.fromEntries(SKILLS.map(n=>[n.id,0])) as CityState['skills'],mastery:Object.fromEntries(TRANSPORT.map(t=>[t.id,0])) as CityState['mastery'],prestige:{points:0,total:0,count:0,perks:{force:0,flow:0,cooldown:0}},run:null,summary:null,lastClaimedRun:0};}
const uint=(n:unknown,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
const amount=(n:unknown)=>typeof n==='string'&&decimal(n).isFinite()&&decimal(n).gte(0);
export function validCity(value:unknown):value is CityState {try{const s=value as CityState;if(!s||s.version!==1||!uint(s.revision)||!['cash','campaignEarned','lifetimeEarned'].every(k=>amount(s[k as 'cash']))||!uint(s.runs)||!uint(s.nextRun)||s.nextRun<1||!uint(s.district,3)||!uint(s.lastClaimedRun)||!SKILLS.every(n=>uint(s.skills[n.id],n.max))||!TRANSPORT.every(t=>uint(s.mastery[t.id]))||!['points','total','count'].every(k=>uint(s.prestige[k as 'points']))||s.prestige.points>s.prestige.total||!PERKS.every(p=>uint(s.prestige.perks[p.id],p.max)))return false;
 if(s.run){const r=s.run;if(!uint(r.id)||r.id<1||!uint(r.district,3)||!uint(r.seed,0xffffffff)||!Number.isFinite(r.elapsed)||r.elapsed<0||r.elapsed>=CITY.duration||!amount(r.earned)||!['served','missed','clicks','nextTarget'].every(k=>uint(r[k as 'served']))||!Array.isArray(r.targets)||r.targets.length>12||new Set(r.targets.map(t=>t.id)).size!==r.targets.length||!['spawnAt','autoAt','brigadeAt','boostUntil','brigadeUntil'].every(k=>Number.isFinite(r[k as 'spawnAt'])&&r[k as 'spawnAt']>=0)||!['impulse','express','brigade'].every(k=>Number.isFinite(r.cooldowns[k as Ability])&&r.cooldowns[k as Ability]>=0)||!r.targets.every(t=>uint(t.id)&&uint(t.type,6)&&Number.isFinite(t.x)&&t.x>=0&&t.x<=1000&&Number.isFinite(t.y)&&t.y>=0&&t.y<=600&&Number.isFinite(t.angle)&&Number.isFinite(t.bornAt)&&t.bornAt>=0&&t.bornAt<=r.elapsed&&Number.isFinite(t.offset)&&t.offset>=0&&t.offset<=2000&&uint(t.variant,2)&&Number.isFinite(t.hp)&&t.hp>0&&t.hp<=t.maxHp&&Number.isFinite(t.maxHp)&&t.maxHp>0&&Number.isFinite(t.expiresAt)&&t.expiresAt>=r.elapsed))return false;}
 if(s.summary){const r=s.summary;if(!uint(r.id)||!uint(r.district,3)||!amount(r.earned)||!['served','missed','clicks'].every(k=>uint(r[k as 'served']))||!Number.isFinite(r.duration)||r.duration<0||r.duration>CITY.duration||typeof r.early!=='boolean'||r.id>s.lastClaimedRun)return false;}return true;
 }catch{return false;}}
function random(r:Run){r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0;return r.seed/4294967296;}
export function stats(s:CityState){return {power:1+s.skills.power+s.prestige.perks.force,radius:105+s.skills.radius*18,critical:.05+s.skills.critical*.05,chain:s.skills.chain,auto:s.skills.auto,profit:1+s.skills.profit*.12,capacity:8+s.prestige.perks.flow};}
export function masteryRank(s:CityState,id:VehicleId){return Math.min(10,Math.floor(Math.sqrt(s.mastery[id]/10)));}
export function districtUnlocked(s:CityState,id:number){return !!DISTRICTS[id]&&decimal(s.campaignEarned).gte(DISTRICTS[id].unlock);}
export function skillCost(s:CityState,id:SkillId){const n=SKILLS.find(n=>n.id===id)!;return decimal(n.cost).mul(decimal(1.7).pow(s.skills[id])).ceil();}
export function canBuySkill(s:CityState,id:SkillId){const n=SKILLS.find(n=>n.id===id);return !!n&&!s.run&&s.skills[id]<n.max&&(!n.requires||s.skills[n.requires[0]]>=n.requires[1])&&decimal(s.cash).gte(skillCost(s,id));}
export function buySkill(s:CityState,id:SkillId){if(!canBuySkill(s,id))return false;s.cash=decimal(s.cash).minus(skillCost(s,id)).toString();s.skills[id]++;return true;}
function spawn(s:CityState){const r=s.run!;if(r.targets.length>=stats(s).capacity)return;const d=DISTRICTS[r.district];const type=d.types[Math.floor(random(r)*d.types.length)],def=TRANSPORT[type];let offset=0,variant=0,position=transportPosition(type,0,0,0),found=false;for(let attempt=0;attempt<18;attempt++){offset=random(r)*(type===6?250:1300);variant=Math.floor(random(r)*3);position=transportPosition(type,0,offset,variant);if(!r.targets.some(t=>Math.hypot(t.x-position.x,t.y-position.y)<95)){found=true;break;}}if(!found)return;const rank=masteryRank(s,def.id);const hp=Math.max(2,def.hp-Math.floor(rank/2));r.targets.push({id:r.nextTarget++,type,...position,bornAt:r.elapsed,offset,variant,hp,maxHp:hp,expiresAt:r.elapsed+(type===6?(1000-offset)/48*1000:40000+random(r)*10000)});}
export function startRun(s:CityState,district=s.district,seed=(Date.now()>>>0)){if(s.run||!districtUnlocked(s,district))return false;s.district=district;s.summary=null;s.run={id:s.nextRun++,district,seed:seed>>>0,elapsed:0,earned:'0',served:0,missed:0,clicks:0,targets:[],nextTarget:1,spawnAt:1800,autoAt:4000,brigadeAt:0,boostUntil:0,brigadeUntil:0,cooldowns:{impulse:0,express:0,brigade:0}};for(let i=0;i<6;i++)spawn(s);return true;}
function service(s:CityState,targets:Target[],work:number){const r=s.run!;const paid:number[]=[];let earned=decimal(0);for(const t of targets){if(!r.targets.some(q=>q.id===t.id))continue;t.hp=Math.max(0,t.hp-work);if(t.hp<=0){const def=TRANSPORT[t.type];const reward=decimal(def.reward).mul(stats(s).profit).mul(1+masteryRank(s,def.id)*.05).floor();earned=earned.plus(reward);r.earned=decimal(r.earned).plus(reward).toString();r.served++;s.mastery[def.id]++;paid.push(t.id);}}
 r.targets=r.targets.filter(t=>!paid.includes(t.id));return {completed:paid,earned:earned.toString()};}
export function clickArea(s:CityState,x:number,y:number){const r=s.run;if(!r||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>CITY.width||y<0||y>CITY.height)return {hit:[],completed:[],earned:'0',critical:false};const p=stats(s);r.clicks++;const critical=random(r)<p.critical;const work=p.power*(critical?2:1)*(r.elapsed<r.boostUntil?2:1);const targets=r.targets.filter(t=>Math.hypot(t.x-x,t.y-y)<=p.radius);const seen=new Set(targets.map(t=>t.id));const direct=service(s,targets,work);let earned=decimal(direct.earned);const completed=[...direct.completed];let frontier=targets.slice();for(let n=0;n<p.chain;n++){let next:Target|undefined;for(const origin of frontier){next=r.targets.find(t=>!seen.has(t.id)&&Math.hypot(t.x-origin.x,t.y-origin.y)<=150);if(next)break;}if(!next)break;seen.add(next.id);const result=service(s,[next],work*.5);earned=earned.plus(result.earned);completed.push(...result.completed);frontier=[next];}return {hit:[...seen],completed,earned:earned.toString(),critical};}
export function abilityReady(s:CityState,id:Ability){return !!s.run&&s.skills[id]>0&&s.run.elapsed>=s.run.cooldowns[id];}
export function activate(s:CityState,id:Ability){const r=s.run;if(!r||!abilityReady(s,id))return false;const reduction=s.prestige.perks.cooldown*2000;const seconds={impulse:25000,express:35000,brigade:40000};r.cooldowns[id]=r.elapsed+seconds[id]-reduction;if(id==='impulse')service(s,[...r.targets],6);if(id==='express')r.boostUntil=r.elapsed+10000;if(id==='brigade'){r.brigadeUntil=r.elapsed+10000;r.brigadeAt=r.elapsed+1000;}return true;}
export function finishRun(s:CityState,early=true){const r=s.run;if(!r)return null;const summary:Summary={id:r.id,district:r.district,earned:r.earned,served:r.served,missed:r.missed,clicks:r.clicks,duration:r.elapsed,early};if(r.id>s.lastClaimedRun){s.cash=decimal(s.cash).plus(r.earned).toString();s.campaignEarned=decimal(s.campaignEarned).plus(r.earned).toString();s.lifetimeEarned=decimal(s.lifetimeEarned).plus(r.earned).toString();s.runs++;s.lastClaimedRun=r.id;}s.summary=summary;s.run=null;return summary;}
export function tick(s:CityState,delta:number){if(!s.run||!Number.isFinite(delta)||delta<=0)return;let remaining=Math.min(delta,CITY.duration-s.run.elapsed);while(remaining>0&&s.run){const step=Math.min(250,remaining),r=s.run;remaining-=step;r.elapsed=Math.min(CITY.duration,r.elapsed+step);for(const t of r.targets)Object.assign(t,transportPosition(t.type,r.elapsed-t.bornAt,t.offset,t.variant));const expired=r.targets.filter(t=>t.expiresAt<=r.elapsed);r.missed+=expired.length;r.targets=r.targets.filter(t=>t.expiresAt>r.elapsed);
 if(r.elapsed>=r.spawnAt){spawn(s);r.spawnAt=r.elapsed+1800;}
 if(s.skills.auto>0&&r.elapsed>=r.autoAt){service(s,r.targets.slice(0,1),s.skills.auto);r.autoAt=r.elapsed+4000;}
 if(r.elapsed<r.brigadeUntil&&r.elapsed>=r.brigadeAt){service(s,r.targets.slice(0,3),stats(s).power);r.brigadeAt=r.elapsed+1000;}
 if(r.elapsed>=CITY.duration)finishRun(s,false);
 }}
export function prestigeGain(s:CityState){return decimal(s.campaignEarned).div(CITY.prestigeThreshold).sqrt().floor().toNumber();}
export function prestige(s:CityState){const gain=prestigeGain(s);if(s.run||gain<1)return false;s.prestige.points+=gain;s.prestige.total+=gain;s.prestige.count++;s.cash='0';s.campaignEarned='0';s.district=0;for(const n of SKILLS)s.skills[n.id]=0;s.summary=null;return true;}
export function buyPerk(s:CityState,id:PerkId){const def=PERKS.find(n=>n.id===id);if(!def||s.run||s.prestige.perks[id]>=def.max)return false;const cost=s.prestige.perks[id]+1;if(s.prestige.points<cost)return false;s.prestige.points-=cost;s.prestige.perks[id]++;return true;}
export function formatMoney(value:Decimal.Value){const d=decimal(value);if(d.gte(1e9))return `${d.div(1e9).toFixed(1).replace('.',',')} млрд`;if(d.gte(1e6))return `${d.div(1e6).toFixed(1).replace('.',',')} млн`;if(d.gte(10000))return `${d.div(1000).toFixed(1).replace('.',',')} тыс.`;return d.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
