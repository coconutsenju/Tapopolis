import Decimal from 'decimal.js';
// Portal offers use full ruble amounts (to kopecks), not abbreviated counters.
export function formatAdMoney(amount:string){const [whole,fraction]=new Decimal(amount).toFixed(2).split('.');return whole.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(fraction==='00'?'':','+fraction);}
