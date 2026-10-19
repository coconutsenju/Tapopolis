import type {CityState} from './city-core';
export const CITY_PROJECTS=[
 {id:'passengers',name:'Пассажирский экспресс',icon:2,description:'+15% оплаты легкового транспорта и автобусов.'},
 {id:'freight',name:'Грузовой контракт',icon:15,description:'+15% оплаты грузовиков, поездов и промышленной техники.'},
 {id:'network',name:'Сервисная сеть',icon:13,description:'+8% работы всех служб и +8% опыта районов.'}
] as const;
export type CityProject='none'|typeof CITY_PROJECTS[number]['id'];
export const validProject=(id:unknown)=>id===undefined||id==='none'||CITY_PROJECTS.some(p=>p.id===id);
export function setCityProject(s:CityState,id:string){if(s.run||s.prestige.count<1||!validProject(id))return false;s.cityProject=id as CityProject;return true;}
export function projectReward(project:CityProject|undefined,kind:string){return project==='passengers'&&['road','bus'].includes(kind)||project==='freight'&&['cargo','rail','industrial'].includes(kind)?1.15:1;}
export function projectName(s:CityState){return CITY_PROJECTS.find(p=>p.id===s.cityProject)?.name??'Выбери проект главы';}
