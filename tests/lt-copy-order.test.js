// Tests for v0.1.6 column order; run with Node.js.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'..','painel.js'),'utf8');
assert.ok(js.startsWith('// SPX-TO-MODULE:0.1.6'));
const view=js.indexOf("      title.textContent=group.code;");
const quantity=js.indexOf("quantity.textContent=",view);
const date=js.indexOf("date.textContent='Data: '",view);
const status=js.indexOf("status.textContent='Status: '",view);
const append=js.indexOf("summary.append(title,quantity,date,status)",view);
assert.ok(view>=0 && view<quantity && quantity<date && date<status && status<append);
const clip=js.indexOf("const rows=selectedLTViews().map(");
const rowText=js.slice(clip,clip+260);
assert.match(rowText,/group\.code,count,formatLTTransportTime\(group\.firstLHTransportMs\),statusSummary/);
assert.ok(js.includes("ltUI.status.onchange=renderLTResults"));
assert.ok(js.includes("to_number:code, pageno:page, count:24"));
assert.ok(js.includes("function parseLHTransportTime"));
console.log('OK: ordem visual e clipboard LT/Quantidade/Data/Status; regra TO e filtros preservados');
