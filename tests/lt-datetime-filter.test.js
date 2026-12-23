// Run in Node: node tests/lt-datetime-filter.test.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','painel.js'),'utf8');
const a=source.indexOf('  // Menor tempo válido na coluna Tempo de transporte LH');
const b=source.indexOf('  function updateLTProgress(){',a);
assert.ok(a>=0&&b>a,'Funções de data/filtro não encontradas');
const code=source.slice(a,b);
let st='',q='';
const ui={filter:{get value(){return q},set value(v){q=v}},
 status:{get value(){return st},set value(v){st=v},replaceChildren(){}}};
const data={groups:new Map(),duplicates:0,conflicts:0,withoutLT:0,invalidBR:0};
const f=new Function('ltUI','ltData','document',
  "const codeLT=v=>String(v??'').trim().toUpperCase();"+
  "const codeBR=v=>String(v??'').trim().toUpperCase();"+
  "const ltStatusName=c=>String(c)==='15'?'SOC_LHTransporting (15)':'Código '+String(c);"+
  code+";return {parseLHTransportTime,formatLTTransportTime,addLTOrders,selectedLTViews};");
const app=f(ui,data,{createDocumentFragment:()=>({append(){}}),createElement:()=>({})});
const epoch=Date.parse('2026-12-23T15:25:00-03:00');
assert.equal(app.parseLHTransportTime(0),0);
assert.equal(app.parseLHTransportTime('23-12-2026 15:25'),epoch);
assert.equal(app.parseLHTransportTime('23/12/2026 15:25'),epoch);
assert.equal(app.parseLHTransportTime(epoch/1000),epoch);
assert.equal(app.parseLHTransportTime(epoch),epoch);
assert.equal(app.parseLHTransportTime('31-02-2026 15:25'),0);
assert.equal(app.formatLTTransportTime(epoch),'23/12/2026 15:25');
assert.equal(app.formatLTTransportTime(0),'—');
app.addLTOrders(data,[
 {lh_id:'LTTEST',shipment_id:'BR1',tracking_status:15,lh_transported_time:0},
 {lh_id:'LTTEST',shipment_id:'BR2',tracking_status:15,lh_transported_time:epoch+2100000},
 {lh_id:'LTTEST',shipment_id:'BR3',tracking_status:10,lh_transported_time:epoch}
]);
const group=data.groups.get('LTTEST');
assert.equal(group.orders.size,3);
assert.equal(group.firstLHTransportMs,epoch);
st='15';assert.equal(app.selectedLTViews()[0].count,2);
assert.equal(app.selectedLTViews()[0].statusSummary,'SOC_LHTransporting (15): 2');
st='10';assert.equal(app.selectedLTViews()[0].count,1);
st='999';assert.equal(app.selectedLTViews().length,0);
st='';assert.equal(app.selectedLTViews()[0].count,3);
q='NO';assert.equal(app.selectedLTViews().length,0);
q='';
app.addLTOrders(data,[{lh_id:'LTTEST',shipment_id:'BR2',tracking_status:15,lh_transported_time:epoch-1500000}]);
assert.equal(group.orders.size,3);
assert.equal(group.firstLHTransportMs,epoch-1500000);
console.log('Date/status regression OK');
