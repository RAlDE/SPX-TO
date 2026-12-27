// SPX-TO-LOADER:1.0.0 — somente RAlDE/SPX-TO.
'use strict';
const SPX_URL='https://spx.shopee.com.br/';
const ROOT='https://raw.githubusercontent.com/RAlDE/SPX-TO/main/';
const CATALOG=ROOT+'catalog.json';
const MODULE=ROOT+'painel.js';

async function githubGet(url){
  const result=await fetch(url+'?t='+Date.now(),{cache:'no-store'});
  if(!result.ok)throw Error('GitHub indisponível (HTTP '+result.status+').');
  return result;
}
async function getPanel(){
  const catalogue=await (await githubGet(CATALOG)).json();
  if(catalogue?.schemaVersion!==1||!Array.isArray(catalogue.modules))
    throw Error('Catálogo SPX-TO inválido.');
  const entry=catalogue.modules.find(item=>item.id==='spx-to'&&item.enabled===true);
  if(!entry||typeof entry.version!=='string'||!/^\d+\.\d+\.\d+$/.test(entry.version))
    throw Error('Versão SPX-TO inválida.');
  if(!Array.isArray(entry.scripts)||entry.scripts.length!==1||
    entry.scripts[0]!==MODULE)throw Error('Origem não autorizada.');
  const code=await (await githubGet(MODULE)).text();
  if(code.length<500||code.length>400000)throw Error('Tamanho inesperado do painel.');
  const version=code.match(/^\/\/ SPX-TO-MODULE:(\d+\.\d+\.\d+)/)?.[1];
  if(version!==entry.version)
    throw Error('GitHub sincronizando a versão. Clique novamente.');
  return {code,version};
}
chrome.action.onClicked.addListener(async tab=>{
  const tabId=tab?.id;
  if(!Number.isInteger(tabId))return;
  try{
    if(!tab.url?.startsWith(SPX_URL))throw Error('Abra o portal SPX.');
    if(!chrome.userScripts?.execute)
      throw Error('Ative "Permitir scripts de usuário" nos detalhes do SPX-TO.');
    const module=await getPanel();
    await chrome.userScripts.execute({target:{tabId},js:[{code:module.code}],world:'MAIN'});
    await chrome.action.setBadgeText({tabId,text:''});
    await chrome.action.setTitle({tabId,title:'BR/TOs — GitHub v'+module.version});
  }catch(error){
    const message=String(error?.message||error);
    const permission=/userScripts|scripts de usuário|not enabled|not allowed/i.test(message);
    await chrome.action.setBadgeBackgroundColor({tabId,color:'#f97316'});
    await chrome.action.setBadgeText({tabId,text:permission?'US!':'ERR'});
    await chrome.action.setTitle({tabId,title:'BR/TOs: '+(
      permission?'Ative "Permitir scripts de usuário" nas opções da extensão.':message)});
    console.error('[SPX-TO]',message);
  }
});
