// Existing indices are permanent save identifiers; new types are appended.
// Sprites and rules share one definition so proportions and specialisations
// cannot drift when another vehicle is added.
export const TRANSPORT=[
 {id:'car',name:'Легковой',hp:8,reward:12,kind:'road',length:4.6,speed:25,image:'transport-sprites.webp',source:[58,220,437,216]},
 {id:'taxi',name:'Такси',hp:10,reward:17,kind:'road',length:4.8,speed:28,image:'transport-sprites.webp',source:[562,224,411,199]},
 {id:'van',name:'Фургон',hp:15,reward:32,kind:'cargo',length:6.2,speed:22,image:'transport-sprites.webp',source:[1038,222,445,211]},
 {id:'bus',name:'Автобус',hp:26,reward:75,kind:'bus',length:12,speed:18,image:'bus-proportional.webp',source:[36,350,1476,332]},
 {id:'truck',name:'Грузовик',hp:35,reward:110,kind:'cargo',length:9,speed:12,image:'truck-proportional.webp',source:[39,275,1471,460]},
 {id:'boat',name:'Катер',hp:45,reward:180,kind:'water',length:10,speed:.065,image:'transport-sprites.webp',source:[1037,652,465,179]},
 {id:'plane',name:'Самолёт',hp:75,reward:380,kind:'air',length:24,speed:25.46,image:'plane.webp',source:[111,21,1366,957]},
 {id:'motorcycle',name:'Мотоцикл',hp:6,reward:9,kind:'road',length:2.3,speed:34,image:'transport-expansion-v1.webp',source:[45,135,433,229]},
 {id:'suv',name:'Внедорожник',hp:18,reward:35,kind:'road',length:5,speed:24,image:'transport-expansion-v1.webp',source:[521,143,470,240]},
 {id:'pickup',name:'Пикап',hp:23,reward:52,kind:'cargo',length:5.6,speed:20,image:'transport-expansion-v1.webp',source:[1029,151,472,232]},
 {id:'minibus',name:'Микроавтобус',hp:22,reward:56,kind:'bus',length:7,speed:20,image:'transport-expansion-v1.webp',source:[35,671,446,182]},
 {id:'ferry',name:'Пассажирский паром',hp:88,reward:390,kind:'water',length:24,speed:.042,image:'transport-expansion-v1.webp',source:[523,666,492,188]},
 {id:'cargoPlane',name:'Грузовой самолёт',hp:120,reward:660,kind:'air',length:34,speed:18.5,image:'transport-expansion-v1.webp',source:[1042,512,470,450]},
 {id:'railcar',name:'Дизельный экспресс',hp:100,reward:420,kind:'rail',length:14,speed:16,image:'transport-regions-v1.webp',source:[13,241,527,127]},
 {id:'shunter',name:'Маневровый тепловоз',hp:130,reward:600,kind:'rail',length:8,speed:10,image:'transport-regions-v1.webp',source:[552,228,378,149]},
 {id:'locomotive',name:'Грузовой тепловоз',hp:200,reward:1100,kind:'rail',length:14,speed:12,image:'transport-regions-v1.webp',source:[930,235,590,138]},
 {id:'mixer',name:'Бетономешалка',hp:85,reward:360,kind:'industrial',length:8.2,speed:16,image:'transport-regions-v1.webp',source:[24,632,520,225]},
 {id:'dumper',name:'Карьерный самосвал',hp:110,reward:530,kind:'industrial',length:8,speed:12,image:'transport-regions-v1.webp',source:[587,564,468,310]},
 {id:'forklift',name:'Вилочный погрузчик',hp:48,reward:170,kind:'industrial',length:3.8,speed:20,image:'transport-regions-v1.webp',source:[1102,640,414,200]}
] as const;
export type VehicleId=typeof TRANSPORT[number]['id'];
export const isWater=(type:number)=>TRANSPORT[type]?.kind==='water';
export const isAir=(type:number)=>TRANSPORT[type]?.kind==='air';
export const isGround=(type:number)=>!!TRANSPORT[type]&&!isWater(type)&&!isAir(type);
