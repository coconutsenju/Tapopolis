import art from './city-special-art.json';
export type SpecialRole='vip'|'cash'|'service'|'column'|'police';
export const SPECIAL_ROLES:SpecialRole[]=['vip','cash','service','column','police'];
export const SPECIAL_NAMES:Record<SpecialRole,string>={vip:'VIP-заказ',cash:'Ценный груз',service:'Сервисная бригада',column:'Колонна доставки',police:'Полицейский патруль'};
export const SPECIAL_BALANCE={minimumChapter:1,minimumLevel:3,minimumDuration:20000,policeDuration:5000,supportDuration:6000,supportWork:1.3,vipWork:1.5,vipPay:3,vipPrecisionPay:1.25,cashWork:2,cashPay:4,columnPay:.25};
export function specialArt(type:number,role?:SpecialRole){return role==='police'||role==='vip'&&type===0?art[role]:type===2&&(role==='cash'||role==='service')?art[role]:undefined;}
export const SPECIAL_ART=art;
