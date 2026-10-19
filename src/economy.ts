import Decimal from 'decimal.js';
Decimal.set({precision:40});
export type Style='glossy'|'realistic'|'cartoon';
export const balance={growth:1.15,orderClicks:10,baseClick:5,offlineRate:.5,offlineCap:8*3600};
export const businesses=[
 {id:'wash',name:'Автомойка «Блеск»',description:'Чистые машины. Хорошее начало.',price:450,rate:3,icon:'wash'},
 {id:'coffee',name:'Кофейня «Утро»',description:'Кофе навынос и постоянные гости.',price:3500,rate:21,icon:'coffee'},
 {id:'service',name:'Автосервис «Пульс»',description:'Больше заказов. Больше возможностей.',price:24000,rate:126,icon:'service'}
];
export const collection=[
 {id:'car',name:'Спорткар «Искра»',subtitle:'Первый герой твоего гаража',price:12000,panel:3},
 {id:'villa',name:'Вилла «Горизонт»',subtitle:'Дом с видом на новую жизнь',price:80000,panel:1},
 {id:'yacht',name:'Яхта «Свобода»',subtitle:'Твоя следующая большая мечта',price:300000,panel:0}
];
export interface State {version:1;revision:number;cash:string;earned:string;clicks:number;orders:number;tool:number;levels:number[];owned:string[];selected:string;style:Style;lastAt:number;offline:{id:string;amount:string;claimed:boolean}|null}
export function fresh(now=Date.now()):State{return {version:1,revision:0,cash:'0',earned:'0',clicks:0,orders:0,tool:0,levels:[0,0,0],owned:[],selected:'car',style:'glossy',lastAt:now,offline:null};}
export const money=(s:string|number)=>new Decimal(s);
export function valid(s:unknown):s is State {try{const q=s as State;return q.version===1&&Number.isSafeInteger(q.revision)&&q.revision>=0&&['cash','earned'].every(k=>{const d=money(q[k as 'cash']);return d.isFinite()&&d.gte(0);})&&['clicks','orders','tool'].every(k=>Number.isSafeInteger(q[k as 'clicks'])&&q[k as 'clicks']>=0)&&q.tool<=100&&Array.isArray(q.levels)&&q.levels.length===3&&q.levels.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000)&&Array.isArray(q.owned)&&new Set(q.owned).size===q.owned.length&&q.owned.every(id=>collection.some(c=>c.id===id))&&collection.some(c=>c.id===q.selected)&&['glossy','realistic','cartoon'].includes(q.style)&&Number.isFinite(q.lastAt)&&q.lastAt>=0&&(q.offline===null||typeof q.offline.id==='string'&&typeof q.offline.claimed==='boolean'&&money(q.offline.amount).isFinite()&&money(q.offline.amount).gte(0));}catch{return false;}}
export function clickValue(s:State){return money(balance.baseClick).mul(money(1.35).pow(s.tool));}
export function toolCost(s:State){return money(100).mul(money(1.65).pow(s.tool)).ceil();}
export function businessCost(s:State,i:number,n=1){const base=money(businesses[i].price).mul(money(balance.growth).pow(s.levels[i]));return base.mul(money(balance.growth).pow(n).minus(1)).div(money(balance.growth).minus(1)).ceil();}
export function income(s:State){return businesses.reduce((total,b,i)=>{const level=s.levels[i];const milestones=[25,50,100,200].filter(n=>level>=n).length;return total.plus(money(b.rate).mul(level).mul(2**milestones));},money(0)).mul(1+s.owned.length*.05);}
function credit(s:State,amount:Decimal){s.cash=money(s.cash).plus(amount).toString();s.earned=money(s.earned).plus(amount).toString();}
function spend(s:State,cost:Decimal){if(money(s.cash).lt(cost))return false;s.cash=money(s.cash).minus(cost).toString();return true;}
export function advance(s:State,now:number,offline=false){const from=s.lastAt;const seconds=Math.max(0,(now-from)/1000);s.lastAt=Math.max(from,now);const amount=income(s).mul(offline?Math.min(seconds,balance.offlineCap)*balance.offlineRate:seconds);credit(s,amount);if(offline&&seconds>=60&&amount.gt(0))s.offline={id:`${from}-${now}`,amount:amount.toString(),claimed:false};return amount;}
export function click(s:State){const amount=clickValue(s);credit(s,amount);s.clicks++;const complete=s.clicks%balance.orderClicks===0;if(complete){credit(s,amount.mul(5));s.orders++;}return {amount,complete};}
export function buyTool(s:State){if(s.tool>=100||!spend(s,toolCost(s)))return false;s.tool++;return true;}
export function buyBusiness(s:State,i:number,quantity:1|10|'max'){if(!businesses[i])return 0;let n=quantity==='max'?1000-s.levels[i]:Math.min(quantity,1000-s.levels[i]);if(quantity==='max'){let lo=0,hi=n;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(businessCost(s,i,mid).lte(s.cash))lo=mid;else hi=mid-1;}n=lo;}if(n<1||!spend(s,businessCost(s,i,n)))return 0;s.levels[i]+=n;return n;}
export function buyCollection(s:State,id:string){const c=collection.find(c=>c.id===id);if(!c||s.owned.includes(id)||!spend(s,money(c.price)))return false;s.owned.push(id);s.selected=id;return true;}
export function fmt(value:string|number|Decimal){const d=new Decimal(value);const units=['','тыс.','млн','млрд','трлн'];let n=d,unit=0;while(n.gte(1000)&&unit<units.length-1){n=n.div(1000);unit++;}return `${n.toFixed(unit?1:0).replace('.',',')} ${units[unit]}`.trim();}
