import fs from 'node:fs';import assert from 'node:assert/strict';
const modes=['precision','area','automation'];
const parts=modes.map(mode=>JSON.parse(fs.readFileSync(`verification/ad-economy-${mode}.json`,'utf8')));
for(let i=0;i<parts.length;i++){assert.equal(parts[i].complete,true);assert.equal(parts[i].reports.length,30);assert.deepEqual(parts[i].config,parts[0].config);assert.ok(parts[i].reports.every((r:any)=>r.mode===modes[i]));}
const reports=parts.flatMap(p=>p.reports);assert.equal(new Set(reports.map(r=>`${r.mode}/${r.ads}/${r.chapter}`)).size,90);
assert.ok(reports.every(r=>r.ready&&r.maxNodes<r.available*.25&&r.maxRanks<r.availableRanks*.25));
const result={...parts[0],completedAt:new Date().toISOString(),reports};
fs.writeFileSync('verification/ad-economy.json',JSON.stringify(result,null,2));console.log(JSON.stringify({complete:true,cases:reports.length,first:reports.filter(r=>r.ads==='none'&&r.chapter===1),maxNodeFraction:Math.max(...reports.map(r=>r.maxNodes/r.available)),maxRankFraction:Math.max(...reports.map(r=>r.maxRanks/r.availableRanks))}));
