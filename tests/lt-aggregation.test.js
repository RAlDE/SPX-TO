// Testes locais de agregação LT — executar com Node.js: node tests/lt-aggregation.test.js
'use strict';
const assert=require('node:assert/strict');
function createLTData(){return{groups:new Map(),duplicates:0,conflicts:0,withoutLT:0,invalidBR:0};}
const codeLT=v=>String(v??'').trim().toUpperCase(),codeBR=v=>String(v??'').trim().toUpperCase();
function addLTOrders(target,records){
 for(const record of records){
  const code=codeLT(record?.lh_id),br=codeBR(record?.shipment_id);
  if(!/^LT[A-Z0-9]+$/.test(code)){target.withoutLT++;continue;}
  if(!/^BR[A-Z0-9]+$/.test(br)){target.invalidBR++;continue;}
  let g=target.groups.get(code);
  if(!g){g={code,orders:new Map(),tos:new Set()};target.groups.set(code,g);}
  const status=record?.tracking_status==null?'Desconhecido':String(record.tracking_status);
  const to=String(record?.TO_id??'').trim().toUpperCase();
  if(to.startsWith('TO'))g.tos.add(to);
  const current=g.orders.get(br);
  if(current){target.duplicates++;if(!current.statuses.has(status)){target.conflicts++;current.statuses.add(status);}}
  else g.orders.set(br,{statuses:new Set([status]),to});
 }
}
const ltStatusName=code=>String(code)==='15'?'SOC_LHTransporting (15)':'Código '+String(code);
function summarizeLT(group){
 const counts=new Map();
 for(const row of group.orders.values()){
  const code=row.statuses.size===1?[...row.statuses][0]:'Conflito';
  counts.set(code,(counts.get(code)||0)+1);
 }
 return [...counts.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0])))
 .map(([status,count])=>(status==='Conflito'?'Status divergente':ltStatusName(status))+': '+count).join(' | ');
}
let checks=0;function test(label,fn){fn();checks++;console.log('OK',label);}
const a=createLTData();
addLTOrders(a,[{lh_id:'LTAAA',shipment_id:'BR001',TO_id:'TO1',tracking_status:15},
 {lh_id:'LTAAA',shipment_id:'BR002',TO_id:'TO2',tracking_status:15},
 {lh_id:'LTBBB',shipment_id:'BR003',TO_id:'TO3',tracking_status:5}]);
test('Agrupa LT repetida',()=>assert.equal(a.groups.get('LTAAA').orders.size,2));
test('Contagem status 15',()=>assert.equal(summarizeLT(a.groups.get('LTAAA')),'SOC_LHTransporting (15): 2'));
test('TOs distintas',()=>assert.equal(a.groups.get('LTAAA').tos.size,2));
test('LT diferente mantém grupo',()=>assert.equal(a.groups.get('LTBBB').orders.size,1));
addLTOrders(a,[{lh_id:'LTAAA',shipment_id:'BR001',TO_id:'TO1',tracking_status:15}]);
test('Mesmo BR e LT não duplica',()=>assert.equal(a.groups.get('LTAAA').orders.size,2));
test('Duplicata é detectada',()=>assert.equal(a.duplicates,1));
addLTOrders(a,[{lh_id:'LTAAA',shipment_id:'BR001',tracking_status:7}]);
test('Status divergente é sinalizado',()=>assert.equal(a.conflicts,1));
test('Divergência conta BR uma vez',()=>assert.equal(a.groups.get('LTAAA').orders.size,2));
test('Distribuição de conflito',()=>assert.match(summarizeLT(a.groups.get('LTAAA')),/Status divergente: 1/));
addLTOrders(a,[{lh_id:'-',shipment_id:'BR004',tracking_status:15},
 {lh_id:'',shipment_id:'BR005',tracking_status:15},
 {lh_id:'LTAAA',shipment_id:'INVALID',tracking_status:15}]);
test('Sem LT não vira LT fictícia',()=>assert.equal(a.withoutLT,2));
test('BR inválido ignorado',()=>assert.equal(a.invalidBR,1));
const b=createLTData();
addLTOrders(b,[{lh_id:' ltaaa ',shipment_id:'br001',tracking_status:15}]);
test('Normaliza LT e BR',()=>assert.ok(b.groups.get('LTAAA').orders.has('BR001')));
test('Status não mapeado fica numérico',()=>assert.equal(summarizeLT(a.groups.get('LTBBB')),'Código 5: 1'));
console.log('Testes LT:',checks);
