// SPX-TO v0.2.0 — carregador separado de outras extensões
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..');
const loader=fs.readFileSync(path.join(dir,'abrir.js'),'utf8');
const panel=fs.readFileSync(path.join(dir,'painel.js'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const catalog=JSON.parse(fs.readFileSync(path.join(dir,'catalog.json'),'utf8'));
new Function(loader);new Function(panel);
assert.equal(manifest.version,'0.2.0');
assert.equal(catalog.modules[0].version,'0.2.0');
assert.ok(manifest.permissions.includes('userScripts'));
assert.ok(loader.includes('chrome.userScripts.execute'));
assert.ok(loader.includes("world:'MAIN'"));
assert.ok(loader.includes('RAlDE/SPX-TO/main'));
assert.ok(!loader.includes('spx-dv')&&!loader.includes('spx-onhold'));
assert.ok(panel.includes('LH_TRANSPORT_STATUSES.has(status)'));
assert.ok(panel.includes('to_number:code, pageno:page, count:24'));
console.log('OK loader SPX-TO independente');
