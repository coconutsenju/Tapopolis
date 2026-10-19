import ts from 'typescript';import fs from 'node:fs';
const path='src/city-main.ts';let code=fs.readFileSync(path,'utf8');const file=ts.createSourceFile(path,code,ts.ScriptTarget.Latest,true),edits=[];
function visit(n){if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.name.text==='insertAdjacentHTML'&&n.arguments[1]&&!n.arguments[1].getText(file).startsWith('translateMarkup('))edits.push(n.arguments[1]);ts.forEachChild(n,visit);}visit(file);
for(const n of edits.sort((a,b)=>b.pos-a.pos))code=code.slice(0,n.getStart(file))+'translateMarkup('+code.slice(n.getStart(file),n.end)+')'+code.slice(n.end);
code=code.replaceAll('Видео · ещё','Смотреть рекламу · ещё').replaceAll('Уже в кошельке. Видео добавит ещё столько же.','Уже в кошельке. Реклама добавит ещё столько же.');fs.writeFileSync(path,code);
const result='src/city-results-ui.ts';fs.writeFileSync(result,fs.readFileSync(result,'utf8').replaceAll('Видео · ещё','Смотреть рекламу · ещё'));
