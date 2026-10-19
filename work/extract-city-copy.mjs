import ts from 'typescript';import fs from 'node:fs';
const entries=new Map();
for(const name of fs.readdirSync('src').filter(n=>n.startsWith('city')&&n.endsWith('.ts')&&!['city-v1.ts','city-i18n.ts'].includes(n))){
 const code=fs.readFileSync('src/'+name,'utf8'),file=ts.createSourceFile(name,code,ts.ScriptTarget.Latest,true);
 function visit(node){if(ts.isStringLiteralLike(node)||ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node)){
  const literal=node.text;if(/[А-Яа-яЁё]/.test(literal)){
   const clean=literal.replace(/<[^>]*>|<[^>]*$/g,'|').replace(/\b(?:aria-label|placeholder|title|alt)=["']([^"']+)["']/g,'|$1|');
   for(let fragment of clean.split('|')){fragment=fragment.trim().replace(/^['"=>]+|[<'"]+$/g,'').trim();if(!/[А-Яа-яЁё]/.test(fragment))continue;
    // Incomplete tag attributes may surround readable snippets at template boundaries.
    fragment=fragment.replace(/^[^А-Яа-яЁё]*?(?=[А-Яа-яЁё])/,'');if(fragment.length>800)continue;
    entries.set(fragment,[...(entries.get(fragment)||[]),name]);
   }
  }}ts.forEachChild(node,visit);}visit(file);
}
const list=[...entries].sort((a,b)=>a[0].localeCompare(b[0],'ru')).map(([ru,files],i)=>({i,ru,files:[...new Set(files)]}));
fs.writeFileSync('work/city-copy-inventory.json',JSON.stringify(list,null,2));
console.log(JSON.stringify({entries:list.length,chars:list.reduce((n,e)=>n+e.ru.length,0)}));
