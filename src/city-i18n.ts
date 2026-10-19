import en from './city-en.json';
export type Language='ru'|'en';
export const LANGUAGE_KEY='tapopolis-language';
let language:Language='ru';
const russian=/[А-Яа-яЁё]/;
const numbers=/[+-]?\d+(?:[.,]\d+)?/g;
const canonical=(s:string)=>s.toLocaleLowerCase('ru').replace(numbers,'{n}');
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const dictionary=new Map<string,{source:string;value:string}>();
for(const [source,value] of Object.entries(en))dictionary.set(canonical(source),{source,value});
const pattern=[...dictionary.values()].sort((a,b)=>b.source.length-a.source.length).map(({source})=>source.split(numbers).map(escape).join('[+-]?\\d+(?:[.,]\\d+)?')).join('|');
const expression=new RegExp('(^|[^А-Яа-яЁё])('+pattern+')(?![А-Яа-яЁё])','giu');
const missing=new Set<string>();
export function currentLanguage(){return language;}
export function numberLocale(){return language==='en'?'en-GB':'ru-RU';}
export function chooseLanguage(code:string|undefined):Language {const base=(code??'').toLowerCase().split(/[-_]/)[0];return ['ru','be','kk','uk','uz'].includes(base)?'ru':'en';}
export function setLanguage(next:Language){language=next;if(typeof document!=='undefined'){document.documentElement.lang=next;document.title=next==='en'?'Tapopolis — City Incremental':'Tapopolis — городская инкременталка';}}
export function initialLanguage(saved:string|null,browser:string,localOverride?:string){setLanguage(saved==='ru'||saved==='en'?saved:localOverride==='ru'||localOverride==='en'?localOverride:chooseLanguage(browser));}
export function portalLanguage(sdkLanguage:string|undefined,saved:string|null){setLanguage(saved==='ru'||saved==='en'?saved:sdkLanguage?chooseLanguage(sdkLanguage):language);}
export function translateText(value:unknown):string {
 const text=String(value??'');if(language==='ru')return text;if(!russian.test(text))return text.replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2');
 const translated=text.replace(expression,(_match,prefix:string,match:string)=>{
  const entry=dictionary.get(canonical(match));if(!entry)return prefix+match;
  const sourceNumbers:string[]=(entry.source.match(numbers)??[]).map(n=>n.replace(',','.')),actualNumbers:string[]=match.match(numbers)??[];
  let out=entry.value.replace(numbers,n=>{const index=sourceNumbers.indexOf(n.replace(',','.'));return index>=0?(actualNumbers[index]??n).replace(',','.'):n;});
  if(match===match.toUpperCase())out=out.toUpperCase();else if(/^[^А-Яа-яЁё]*[а-яё]/.test(match)&&!['K','M','B','T','Qa'].includes(out))out=out===out.toUpperCase()?out.toLowerCase():/^[^A-Za-z]*[A-Z]{2}/.test(out)?out:out.replace(/[A-Z]/,c=>c.toLowerCase());
  return prefix+out;
 });
 const formatted=translated.replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2');if(russian.test(formatted))missing.add(formatted);return formatted;
}
export function translationGaps(){return [...missing];}
export function clearTranslationGaps(){missing.clear();}
// Localize presentation only. IDs, saved ranks and contract comparisons stay stable.
export function translateMarkup(markup:string){if(language==='ru')return markup;return markup.split(/(<[^>]*>)/g).map(part=>part.startsWith('<')?part.replace(/\b(aria-label|placeholder|title|alt)=(['"])(.*?)\2/g,(_all,key,quote,value)=>key+'='+quote+translateText(value)+quote):translateText(part)).join('');}
