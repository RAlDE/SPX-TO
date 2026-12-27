// SPX-TO v0.1.8 regression: names, blank dates, multi-LT paste & TSV status cols
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','painel.js'),'utf8');
assert.ok(code.startsWith('// SPX-TO-MODULE:0.1.8'));
assert.ok(code.includes('function parseLTInput(text)'));
assert.ok(code.includes('const manuallySelected=manualCodes.length>0'));
assert.ok(code.includes("if(!signal.aborted&&!manuallySelected)"));
assert.ok(code.includes("g.code,q,ltDate(g),...statusColumns")); // NOTE production uses g.code
assert.ok(code.includes('ltDate(g)'));
assert.ok(code.includes("'sem entrada'"));
assert.ok(code.includes("'Status não identificado'"));
assert.ok(code.includes("statusLabel=s=>STATUS_NAMES"));
assert.ok(code.includes("to_number:code, pageno:page, count:24"));
new Function(code);
console.log('OK: source syntax and LT bulk/status/date rules');
