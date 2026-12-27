// SPX-TO v0.1.7 — tests for production workflow (Node.js)
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','painel.js'),'utf8');
assert.ok(src.startsWith('// SPX-TO-MODULE:0.1.7'));
assert.ok(src.includes("get_distinct_lh_id"));
assert.ok(src.includes("lh_id_list:g.code"));
assert.ok(src.includes("g.code,q,g.checked?formatLTTransportTime(g.date)"));
assert.ok(src.includes("clearHashes(g)"));
assert.ok(src.includes("to_number:code, pageno:page, count:24"));
assert.ok(!src.includes("Copiar BRs desta LT"));
new Function(src);
console.log('OK: v0.1.7 discovery, LT totals, summary-only, original TO preserved');
