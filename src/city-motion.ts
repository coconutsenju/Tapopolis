import {MOTION_BALANCE} from './city-balance';
import {TRANSPORT,isWater,isAir} from './city-transport';
type Point=readonly[number,number];
const passenger:Point[]=[[70,250],[775,250],[775,330],[70,330],[70,250]];
const taxi:Point[]=[[70,255],[440,255],[440,100],[440,255],[775,255],[775,330],[70,330],[70,255]];
function along(points:Point[],distance:number){const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));const total=lengths.reduce((a,b)=>a+b,0);let d=((distance%total)+total)%total;for(let i=0;i<lengths.length;i++){if(d<=lengths[i]){const a=points[i],b=points[i+1],f=d/lengths[i];return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,angle:Math.atan2(b[1]-a[1],b[0]-a[0])};}d-=lengths[i];}return {x:points[0][0],y:points[0][1],angle:0};}
export const MOTION_LABELS=['Односторонний поток по полосам','Выезд через перекрёсток','Прямая доставка','Маршрут с остановками','Медленный грузовой рейс','Плавная дуга на воде','Движение по рулёжной дорожке','Быстрый одиночный рейс по полосе','Плавное движение по городской полосе','Грузовая доставка без остановок','Короткие остановки на пассажирском маршруте','Медленный водный маршрут вокруг причалов','Тяжёлое руление по воздушному коридору','Пассажирский путь с остановками','Маневровый путь с рабочими паузами','Прямой грузовой путь','Доставка бетона по сервисной полосе','Медленный карьерный рейс','Рабочий маршрут с остановками'];
export function transportPosition(type:number,age:number,offset:number,variant:number,district?:number,motionVersion:2|3=3){
 if(district!==undefined)return closePosition(type,age,offset,variant,district,motionVersion);
 const seconds=Math.max(0,age)/1000;
 if(type===5){const theta=offset/1000*Math.PI*2+seconds*.06;return {x:922+42*Math.cos(theta),y:320+175*Math.sin(theta),angle:Math.atan2(175*Math.cos(theta),-42*Math.sin(theta))};}
 if(type===6){const x=Math.min(1000,Math.max(0,offset+seconds*48));return {x,y:75+variant*65+x*.1,angle:Math.atan2(.1,1)};}
 if(type===1)return along(taxi,offset+seconds*18);
 if(type===3){const phase=Math.max(0,age)%8000;const moving=Math.floor(Math.max(0,age)/8000)*6000+Math.min(phase,6000);return along(passenger,offset+moving/1000*13);}
 if(type===2||type===4){const lane=type===2?290:312;const loop=[ [75,lane],[765,lane],[765,lane+14],[75,lane+14],[75,lane] ] as Point[];return along(loop,offset+seconds*(type===2?16:8));}
 return along(passenger,offset+seconds*15);
}

function closePosition(type:number,age:number,offset:number,variant:number,district:number,motionVersion:2|3){
 const seconds=Math.max(0,age)/1000;
 const def=TRANSPORT[type],factor=motionVersion===2?1:isWater(type)?MOTION_BALANCE.water:isAir(type)?MOTION_BALANCE.air:def.kind==='rail'?MOTION_BALANCE.rail:MOTION_BALANCE.road;
 if(district===4){const clock=type===13?Math.floor(seconds/8)*6+Math.min(seconds%8,6):type===14?Math.floor(seconds/4)*3+Math.min(seconds%4,3):seconds;return {x:offset+clock*def.speed*factor,y:[156,281,406][variant%3],angle:0};}if(district===5){const clock=type===18?Math.floor(seconds/5)*4+Math.min(seconds%5,4):seconds;return {x:offset+clock*def.speed*factor,y:[199,294,390][variant%3],angle:0};}
 if(isWater(type)){const a=offset/1000*Math.PI*2+seconds*def.speed*factor;return {x:740+170*Math.cos(a),y:305+160*Math.sin(a),angle:Math.atan2(160*Math.cos(a),-170*Math.sin(a))};}
 if(isAir(type)){const x=offset+seconds*def.speed*factor;return {x,y:128+x*.29,angle:Math.atan2(.29,1)};}
 const moving=def.kind==='bus'?Math.floor(seconds/(type===3?6:6.5))*(type===3?4:5)+Math.min(seconds%(type===3?6:6.5),type===3?4:5):seconds;
 // Keep the route clocks of already saved original vehicles unchanged.
 const roadSpeed=(type<7?(type===4?12:district===2?24:25):def.speed)*factor;
 if(district===2){const y=offset+moving*roadSpeed;return {x:190-y*.068+(variant%2===0?-13:13),y,angle:Math.atan2(1,-.068)};}
 if(district===3){const x=offset+moving*roadSpeed;return {x,y:450+x*.235+(variant%2===0?9:-9),angle:Math.atan2(.235,1)};}
 const lane=variant%4,y=[238,298,358,418][lane];
 const speed=def.speed*factor;
 if(type===1&&variant===0){const distance=offset+seconds*28*factor,arc=30*Math.PI/2;if(distance<=480)return {x:distance,y:238,angle:0};if(distance<480+arc){const a=Math.PI/2-(distance-480)/30;return {x:480+30*Math.cos(a),y:208+30*Math.sin(a),angle:a-Math.PI/2};}return {x:510,y:208-(distance-480-arc),angle:-Math.PI/2};}
 return {x:offset+moving*speed,y,angle:0};
}
