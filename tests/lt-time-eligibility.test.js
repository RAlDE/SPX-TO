// Regression for SPX-TO v0.1.9: ignore timestamps outside LH transport statuses.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','painel.js'),'utf8');
assert.ok(source.startsWith('// SPX-TO-MODULE:0.1.9'));
assert.ok(source.includes("LH_TRANSPORT_STATUSES.has(status)"));
assert.ok(source.includes("g.code,q,ltDate(g),...statusColumns(g,ltUI.status.value)"));
assert.ok(source.includes("to_number:code, pageno:page, count:24"));
assert.ok(source.includes("'sem entrada'"));
new Function(source);
console.log('OK v0.1.9');
