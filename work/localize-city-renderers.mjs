import ts from 'typescript';import fs from 'node:fs';
// Add explicit localization at DOM/canvas presentation boundaries, not to game data.
for(const name of fs.readdirSync('src').filter(n=>n.startsWith('city')&&n.endsWith('.ts')&&!['city-i18n.ts','city-v1.ts'].includes(n))){
 let code=fs.readFileSync('src/'+name,'utf8');const file=ts.createSourceFile(name,code,ts.ScriptTarget.Latest,true),edits=[];const used=new Set();
 function wrap(node,fn){if(ts.isCallExpression(node)&&node.expression.getText(file)===fn)return;edits.push({start:node.getStart(file),end:node.end,fn});used.add(fn);}
 function visit(node){
  if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isPropertyAccessExpression(node.left)){
   const property=node.left.name.text;if(property==='innerHTML')wrap(node.right,'translateMarkup');if(property==='textContent')wrap(node.right,'translateText');
  }
  if(ts.isCallExpression(node)&&ts.isPropertyAccessExpression(node.expression)){
   if(node.expression.name.text==='setAttribute'&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0])&&['aria-label','placeholder','title','alt'].includes(node.arguments[0].text)&&node.arguments[1])wrap(node.arguments[1],'translateText');
   if(node.expression.name.text==='fillText'&&node.arguments[0])wrap(node.arguments[0],'translateText');
  }
  ts.forEachChild(node,visit);
 }visit(file);if(!edits.length)continue;
 for(const e of edits.sort((a,b)=>b.start-a.start))code=code.slice(0,e.start)+e.fn+'('+code.slice(e.start,e.end)+')'+code.slice(e.end);
 code=`import {${[...used].join(',')}} from './city-i18n';\n`+code;fs.writeFileSync('src/'+name,code);
 console.log(name+': '+edits.length+' render boundaries');
}
