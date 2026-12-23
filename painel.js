// SPX-TO-MODULE:0.1.6
(() => {
  if (location.origin !== 'https://spx.shopee.com.br') return;
  const existing = document.getElementById('spx-br-to-panel');
  if (existing) {
    existing.hidden = !existing.hidden;
    return;
  }
  const host = document.createElement('div');
  host.id = 'spx-br-to-panel';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{position:fixed;right:14px;top:14px;z-index:2147483647;width:min(480px,94vw);color:#f8fafc;color-scheme:dark;font:15px/1.45 Arial,sans-serif;text-align:left;user-select:text}
      section{display:flex;flex-direction:column;max-height:94vh;background:#101010;border:1px solid #383838;border-radius:14px;box-shadow:0 22px 62px #0008;overflow:hidden}
      header,footer,nav{display:flex;align-items:center;gap:10px;padding:12px 16px;flex-wrap:wrap}
      header{
        background:linear-gradient(135deg,#ff6a00,#e94b00 68%,#9a3412);
        border-bottom:1px solid #fb923c;color:white;font-size:19px;
        cursor:grab;touch-action:none;user-select:none
      }
      header.dragging{cursor:grabbing}
      header button{touch-action:manipulation}
      textarea::placeholder{color:#aaa}
      button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid #fb923c;outline-offset:-2px}
      footer{color:#ffbf91;font-weight:600}
      summary::marker{color:#fb923c}
      small{font-size:12px;color:#fff7ed;font-weight:700}
      header button{margin-left:auto;background:#0004;color:white;font-size:21px;padding:0 9px;border:1px solid #ffffff70}
      label{margin:14px 16px 5px;font-weight:600}
      textarea{background:#080808;color:white;margin:0 16px;min-height:54px;max-height:20vh;resize:vertical;padding:10px;font:14px/1.5 monospace}
      textarea,button,details{border:1px solid #454545;border-radius:8px}
      button{background:#292929;color:#fafafa;padding:8px 12px;cursor:pointer;font:600 13px system-ui}
      #search{background:#ff6a00;color:#181008;border-color:#ff842e}
      button:hover:enabled{filter:brightness(1.14)}
      button:disabled{opacity:.5;cursor:default}
      main{overflow:auto;overscroll-behavior:contain;background:#101010}
      details{margin:10px 14px;background:#1b1b1b}
      summary{cursor:pointer;padding:12px;font-weight:650;overflow-wrap:anywhere}
      span{display:block;font-weight:500;color:#cbd5e1;margin-left:16px}
      .ok{color:#86efac}.error{color:#fca58b}
      pre{margin:0;padding:10px 18px;line-height:1.65;border-top:1px solid #383838;color:#fff}
      details button{margin:0 16px 12px}
      footer:empty,output:empty{display:none}
      output{padding:0 16px 10px;overflow-wrap:anywhere}
      #mode-tabs{background:#171717;padding:9px 14px;gap:8px}
      #mode-tabs button{flex:1}
      #mode-tabs button[aria-pressed="true"]{background:#ff6a00;color:#19110a;border-color:#fb923c}
      #lt-mode{display:none;flex-direction:column;overflow:hidden;min-height:0}
      #lt-mode.active{display:flex}
      #lt-mode .hint{padding:8px 16px;color:#d7d7d7;font-size:12px}
      #lt-mode nav{padding:7px 14px;gap:7px}
      #lt-search{background:#ff6a00;color:#19110a;border-color:#ff842e}
      #lt-filter,#lt-status{margin:3px 14px 8px;padding:9px;background:#080808;color:#fff;border:1px solid #454545;border-radius:8px}
      #lt-status{margin-bottom:4px}
      #lt-results .lt-time{color:#ffd7b2;font-weight:650}
      #lt-feedback{padding:4px 14px 8px;color:#e8c9b4;font-size:12px}
      #lt-results{overflow:auto;min-height:50px;max-height:52vh}
      #lt-results details{margin:8px 14px;overflow-wrap:anywhere}
      #lt-results details span{margin:3px 0 0;color:#d1d5db;font-size:12px}
      #lt-results pre{white-space:pre-wrap;max-height:210px;overflow:auto;font-size:12px}
      #lt-results .lt-copy-one{margin:6px 16px 10px}
      #lt-progress{padding:7px 14px;color:#ffbf91;font-size:12px;display:block}
    </style>
    <section aria-label="BRs por TO">
      <header title="Arraste para mover"><strong>BR/TOs</strong><small>v0.1.6</small><button title="Ocultar" aria-label="Ocultar">×</button></header>
      <nav id="mode-tabs" aria-label="Consultas disponíveis"><button id="tab-to" aria-pressed="true">TOs → BRs</button><button id="tab-lt" aria-pressed="false">LTs da roteirização</button></nav>
      <label for="input">Números das TOs</label>
      <textarea id="input" rows="3" placeholder="Cole uma ou mais TOs"></textarea>
      <nav><button id="search">Pesquisar</button><button id="all" disabled>Copiar todos os BRs</button></nav>
      <output role="status"></output>
      <footer></footer><main></main>
      <div id="lt-mode" aria-label="LTs da roteirização">
        <div class="hint">Consulta a roteirização da estação selecionada no SPX. Agrupa cada LT uma vez e conta BRs distintos. Uma pesquisa completa pode exigir muitas páginas.</div>
        <nav><button id="lt-search">Pesquisar LTs</button><button id="lt-stop" disabled>Parar</button><button id="lt-copy" disabled>Copiar LTs</button></nav>
        <input id="lt-filter" type="search" placeholder="Filtrar código de LT nos resultados" aria-label="Filtrar LT" />
        <label for="lt-status">Filtrar status dos BRs</label>
        <select id="lt-status" aria-label="Filtrar status dos BRs"><option value="">Todos os status</option></select>
        <output id="lt-feedback" role="status"></output>
        <footer id="lt-progress"></footer>
        <div id="lt-results"></div>
      </div>
    </section>`;
  document.body.append(host);
  const find = selector => root.querySelector(selector);
  const input = find('textarea');
  const search = find('#search');
  const all = find('#all');
  const message = find('output');
  const results = find('main');
  find('header button').onclick = () => { host.hidden = true; };
  const header = find('header');
  let drag = null;

  function positionPanel(left, top) {
    const bounds = host.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - bounds.width;
    const maxTop = document.documentElement.clientHeight - bounds.height;
    host.style.right = 'auto';
    host.style.left = Math.max(0, Math.min(left, maxLeft)) + 'px';
    host.style.top = Math.max(0, Math.min(top, maxTop)) + 'px';
  }

  header.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    const bounds = host.getBoundingClientRect();
    header.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX - bounds.left, y:event.clientY - bounds.top};
    header.classList.add('dragging');
  });
  header.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    positionPanel(event.clientX - drag.x, event.clientY - drag.y);
  });
  // O navegador libera a captura ao soltar ou cancelar o ponteiro.
  header.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    header.classList.remove('dragging');
  });

  function keepVisible() {
    if (host.hidden || !host.style.left) return;
    const bounds = host.getBoundingClientRect();
    positionPanel(bounds.left, bounds.top);
  }
  new ResizeObserver(keepVisible).observe(host);
  window.addEventListener('resize', keepVisible);

  input.focus();
  let groups = [];

  async function copy(ids) {
    try {
      await navigator.clipboard.writeText(ids.join('\n'));
      message.textContent = ids.length + ' BR(s) copiado(s).';
    } catch {
      message.textContent = 'O navegador bloqueou a cópia. Selecione os BRs na lista e use Ctrl+C.';
    }
  }
  all.onclick = () => copy(groups.flatMap(group => [...group.ids]));

  function createGroup(code) {
    const row = document.createElement('details');
    row.innerHTML = '<summary><b></b><span>Na fila</span></summary><button disabled>Copiar BRs</button><pre></pre>';
    row.querySelector('b').textContent = code;
    const ids = new Set();
    const button = row.querySelector('button');
    button.onclick = () => copy([...ids]);
    results.append(row);
    return {code, ids, row, button, status:row.querySelector('span')};
  }

  async function collect(group) {
    const {code, ids, status} = group;
    let expected;
    let pages = 1;
    let page = 1;
    let warning = '';
    try {
      for (; page <= pages; page++) {
        status.textContent = 'Consultando página ' + page + ' · ' + ids.size + ' BR(s)';
        const query = new URLSearchParams({to_number:code, pageno:page, count:24});
        const response = await fetch('/api/in-station/general_to/outbound/order/search?' + query, {
          credentials:'same-origin', cache:'no-store', signal:AbortSignal.timeout(30000)
        });
        if (!response.ok) throw Error('HTTP ' + response.status);
        const body = await response.json();
        if (Number(body.retcode) !== 0) throw Error(body.message || 'Consulta recusada pelo SPX');
        const data = body.data;
        if (!Array.isArray(data?.list) || !Number.isSafeInteger(data.total) || data.total < 0 ||
            Number(data.pageno) !== page) throw Error('Resposta ou paginação inesperada');
        expected ??= data.total;
        if (data.total !== expected) throw Error('Total alterado durante a consulta. Pesquise novamente');
        pages = Math.ceil(expected / 24);
        if (data.quantity != null && Number(data.quantity) !== expected) warning = 'Totais divergentes no SPX';
        if (data.list.length !== Math.min(24, expected - (page - 1) * 24)) warning = 'Quantidade inesperada na página ' + page;
        for (const order of data.list) {
          const id = String(order?.fleet_order_id ?? '').trim().toUpperCase();
          if (!/^BR[A-Z0-9]+$/.test(id)) warning = 'Pedido sem BR válido';
          else if (ids.has(id)) warning = 'BR repetido na TO';
          else ids.add(id);
        }
      }
    } catch (error) {
      warning = 'Página ' + page + ' · ' + error.message;
    }
    group.complete = !warning && ids.size === expected;
    status.className = group.complete ? 'ok' : 'error';
    const count = ids.size + ' / ' + (expected ?? '?') + ' BRs';
    status.textContent = group.complete ? count + ' · Conferido' : count + ' · Incompleto · ' + warning;
    group.row.querySelector('pre').textContent = [...ids].join('\n');
    group.button.disabled = !ids.size;
    if (!group.complete) group.button.textContent = 'Copiar BRs parciais';
  }


  // === Roteirização LT — independente da consulta existente TO -> BR ===
  // O SPX confirmou POST /spx_delivery/admin/delivery/route/collection_pool/list/v2
  // com pageno e count=50. Não modificar pedidos nem cabeçalhos de sessão.
  const LT_ENDPOINT='/spx_delivery/admin/delivery/route/collection_pool/list/v2';
  const LT_PAGE_SIZE=50;
  const LT_MAX_PAGES=2500; // limite preventivo: nunca afirmar completude além dele
  const LT_DEFAULT_FILTERS={
    min_length:-1,max_length:-1,min_width:-1,max_width:-1,
    min_height:-1,max_height:-1,min_weight:-1,max_weight:-1,
    min_any_dimension:-1,max_any_dimension:-1
  };
  const ltUI={
    tabTO:find('#tab-to'),tabLT:find('#tab-lt'),mode:find('#lt-mode'),
    search:find('#lt-search'),stop:find('#lt-stop'),copy:find('#lt-copy'),
    filter:find('#lt-filter'),status:find('#lt-status'),feedback:find('#lt-feedback'),
    progress:find('#lt-progress'),results:find('#lt-results')
  };
  const toContent=[...find('section').children].filter(child =>
    child!==find('header') && child!==find('#mode-tabs') && child!==ltUI.mode);
  function setMode(mode) {
    const lt=mode==='lt';
    toContent.forEach(element => { element.style.display=lt?'none':''; });
    ltUI.mode.classList.toggle('active',lt);
    ltUI.tabTO.setAttribute('aria-pressed',String(!lt));
    ltUI.tabLT.setAttribute('aria-pressed',String(lt));
  }
  ltUI.tabTO.onclick=()=>setMode('to');
  ltUI.tabLT.onclick=()=>setMode('lt');

  function createLTData() {
    return {groups:new Map(),pagesDone:0,pagesExpected:0,total:null,
      processed:0,duplicates:0,conflicts:0,withoutLT:0,invalidBR:0,
      complete:false,error:'',running:false,controller:null};
  }
  let ltData=createLTData();
  const codeLT=value=>String(value??'').trim().toUpperCase();
  const codeBR=value=>String(value??'').trim().toUpperCase();
  const ltStatusName=code=>String(code)==='15'
    ? 'SOC_LHTransporting (15)' : 'Código '+String(code);
  // Menor tempo válido na coluna Tempo de transporte LH entre os BRs da LT.
  // Suporta Unix em segundos/milissegundos e os formatos textuais do SPX.
  function parseLHTransportTime(value) {
    if(value==null || value==='' || value===0)return 0;
    const s=String(value).trim();
    if(!s||s==='0'||s==='-')return 0;
    let ms=0;
    if(/^\d{10,13}$/.test(s)){
      const num=Number(s);
      ms=s.length<=10?num*1000:num;
    }else{
      const match=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/);
      if(match){
        const d=Number(match[1]),m=Number(match[2]),y=Number(match[3]);
        const h=Number(match[4]),min=Number(match[5]),sec=Number(match[6]||0);
        if(m<1||m>12||d<1||d>31||h>23||min>59||sec>59)return 0;
        ms=Date.UTC(y,m-1,d,h+3,min,sec);
        const check=new Date(ms-3*3600000);
        if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return 0;
      }else if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)&&/(?:Z|[+-]\d{2}:\d{2})$/.test(s)){
        ms=Date.parse(s);
      }
    }
    return Number.isFinite(ms)&&ms>=Date.UTC(2020,0,1)&&ms<Date.UTC(2100,0,1)?ms:0;
  }
  function formatLTTransportTime(ms) {
    if(!ms)return '—';
    const parts=new Intl.DateTimeFormat('pt-BR',{
      timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',
      year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }).formatToParts(ms);
    const p=key=>parts.find(v=>v.type===key)?.value||'';
    return p('day')+'/'+p('month')+'/'+p('year')+' '+p('hour')+':'+p('minute');
  }

  function addLTOrders(target,records) {
    for(const record of records) {
      const code=codeLT(record?.lh_id);
      const br=codeBR(record?.shipment_id);
      if(!/^LT[A-Z0-9]+$/.test(code)) {target.withoutLT++;continue;}
      if(!/^BR[A-Z0-9]+$/.test(br)) {target.invalidBR++;continue;}
      let group=target.groups.get(code);
      if(!group){group={code,orders:new Map(),tos:new Set(),firstLHTransportMs:0};target.groups.set(code,group);}
      const timestamp=parseLHTransportTime(record?.lh_transported_time);
      if(timestamp&&(!group.firstLHTransportMs||timestamp<group.firstLHTransportMs))
        group.firstLHTransportMs=timestamp;
      const status=record?.tracking_status==null?'Desconhecido':String(record.tracking_status);
      const to=String(record?.TO_id??'').trim().toUpperCase();
      if(to.startsWith('TO'))group.tos.add(to);
      const current=group.orders.get(br);
      if(current){
        target.duplicates++;
        if(!current.statuses.has(status)){target.conflicts++;current.statuses.add(status);}
      } else {
        group.orders.set(br,{statuses:new Set([status]),to});
      }
    }
  }
  function summarizeLT(group) {
    const statusCounts=new Map();
    for(const row of group.orders.values()){
      const code=row.statuses.size===1?[...row.statuses][0]:'Conflito';
      statusCounts.set(code,(statusCounts.get(code)||0)+1);
    }
    return [...statusCounts.entries()]
      .sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0])))
      .map(([code,n])=>(code==='Conflito'?'Status divergente':ltStatusName(code))+': '+n)
      .join(' | ');
  }
  function orderedLTGroups(){
    return [...ltData.groups.values()].sort((a,b)=>
      b.orders.size-a.orders.size || a.code.localeCompare(b.code));
  }
  // Selecionar status altera quantidade de BRs exibida/copiada; a data da LT é global.
  function ltGroupView(group,statusFilter='') {
    const orders=[...group.orders.entries()].filter(([,row])=>
      !statusFilter||row.statuses.has(statusFilter));
    const statusSummary=statusFilter
      ?ltStatusName(statusFilter)+': '+orders.length
      :summarizeLT(group);
    return {group,orders,count:orders.length,statusSummary};
  }
  function selectedLTViews() {
    const query=codeLT(ltUI.filter.value);
    const status=ltUI.status.value;
    return orderedLTGroups().filter(group=>!query||group.code.includes(query))
      .map(group=>ltGroupView(group,status)).filter(view=>view.count>0);
  }
  function updateLTStatusFilter() {
    const previous=ltUI.status.value;
    const codes=new Set();
    for(const group of ltData.groups.values())
      for(const order of group.orders.values())
        for(const status of order.statuses)codes.add(status);
    const fragment=document.createDocumentFragment();
    const all=document.createElement('option');
    all.value='';all.textContent='Todos os status';fragment.append(all);
    for(const status of [...codes].sort((a,b)=>Number(a)-Number(b)||a.localeCompare(b))){
      const option=document.createElement('option');
      option.value=status;option.textContent=ltStatusName(status);
      fragment.append(option);
    }
    ltUI.status.replaceChildren(fragment);
    ltUI.status.value=codes.has(previous)?previous:'';
  }
  function updateLTProgress(){
    const pages=ltData.pagesExpected||'?';
    const total=ltData.total??'?';
    ltUI.progress.textContent=ltData.pagesDone+'/'+pages+' páginas · '+
      ltData.processed+'/'+total+' registros · '+ltData.groups.size+
      ' LTs · '+ltData.duplicates+' BR(s) repetidos · '+ltData.withoutLT+' sem LT';
  }
  function renderLTResults(){
    const fragment=document.createDocumentFragment();
    const views=selectedLTViews();
    for(const view of views){
      const {group,orders,count,statusSummary}=view;
      const details=document.createElement('details');
      const summary=document.createElement('summary');
      const title=document.createElement('b');
      title.textContent=group.code;
      const quantity=document.createElement('span');
      quantity.textContent='Quantidade: '+count+' BRs'+
        (ltUI.status.value?' (de '+group.orders.size+' no total)':'')+
        ' · '+group.tos.size+' TOs';
      const date=document.createElement('span');
      date.className='lt-time';
      date.textContent='Data: '+formatLTTransportTime(group.firstLHTransportMs);
      const status=document.createElement('span');
      status.textContent='Status: '+statusSummary;
      summary.append(title,quantity,date,status);
      details.append(summary);
      details.addEventListener('toggle',()=>{
        if(!details.open||details.querySelector('pre'))return;
        const copy=document.createElement('button');
        copy.className='lt-copy-one';
        copy.textContent='Copiar BRs desta LT';
        copy.onclick=async()=>{
          try {
            await navigator.clipboard.writeText(orders.map(([br])=>br).join('\n'));
            ltUI.feedback.textContent=group.code+': '+count+' BRs copiados.';
          }catch{ltUI.feedback.textContent='Cópia bloqueada pelo navegador.';}
        };
        const pre=document.createElement('pre');
        const sample=orders.slice(0,150);
        pre.textContent=sample.map(([br,row])=>br+' · '+
          [...row.statuses].map(ltStatusName).join(' / ')).join('\n')+
          (count>150?'\n... primeiros 150 de '+count+
            '; use o botão para copiar todos.':'');
        details.append(copy,pre);
      });
      fragment.append(details);
    }
    ltUI.results.replaceChildren(fragment);
    if(!views.length)ltUI.results.textContent='Nenhuma LT encontrada nesse filtro.';
    ltUI.copy.disabled=!views.length;
    ltUI.copy.textContent=ltData.complete?'Copiar LTs':'Copiar parcial';
  }
  ltUI.filter.oninput=renderLTResults;
  ltUI.status.onchange=renderLTResults;
  ltUI.copy.onclick=async()=>{
    const rows=selectedLTViews().map(({group,count,statusSummary})=>[
      group.code,count,formatLTTransportTime(group.firstLHTransportMs),statusSummary].join('\t'));
    if(!rows.length)return;
    try{
      await navigator.clipboard.writeText(rows.join('\n'));
      ltUI.feedback.textContent=rows.length+
        ' LTs copiadas (LT, quantidade, data LH, status com contagens).'+
        (ltData.complete?'':' ATENÇÃO: resultado parcial.');
    }catch{ltUI.feedback.textContent='Cópia bloqueada pelo navegador.';}
  };
  ltUI.stop.onclick=()=>{
    if(!ltData.running||!ltData.controller)return;
    ltData.error='Interrompido pelo operador';
    ltData.controller.abort();
    ltUI.feedback.textContent='Parando a pesquisa. Os dados encontrados serão parciais.';
  };
  async function fetchLTPage(page,signal) {
    const payload={pageno:page,count:LT_PAGE_SIZE,...LT_DEFAULT_FILTERS};
    const timeout=setTimeout(()=>{
      if(!signal.aborted)ltData.controller?.abort();
    },30000);
    try {
      const response=await fetch(LT_ENDPOINT,{
        method:'POST',
        credentials:'same-origin',
        cache:'no-store',
        headers:{'Content-Type':'application/json;charset=UTF-8','App':'FMS Portal'},
        body:JSON.stringify(payload),
        signal
      });
      if(!response.ok)throw Error('HTTP '+response.status+' na página '+page);
      const body=await response.json();
      if(Number(body?.retcode)!==0)throw Error(
        String(body?.message||'Consulta recusada pelo SPX').slice(0,150));
      const data=body?.data;
      if(!data||!Array.isArray(data.list)||
         !Number.isSafeInteger(data.total)||data.total<0)
        throw Error('Formato de resposta inesperado na página '+page);
      return data;
    }finally{clearTimeout(timeout);}
  }
  async function scanLTs(){
    if(ltData.running)return;
    const state=createLTData();
    ltData=state;
    state.running=true;
    state.controller=new AbortController();
    ltUI.search.disabled=true;
    ltUI.stop.disabled=false;
    ltUI.copy.disabled=true;
    ltUI.results.replaceChildren();
    ltUI.feedback.textContent='Iniciando consulta da roteirização (somente leitura)...';
    const signal=state.controller.signal;
    const addPage=(page,data)=>{
      if(state.total===null){
        state.total=data.total;
        state.pagesExpected=Math.ceil(data.total/LT_PAGE_SIZE);
        if(state.pagesExpected>LT_MAX_PAGES)
          throw Error('Total acima do limite seguro de '+LT_MAX_PAGES+' páginas.');
      }
      if(data.total!==state.total)
        throw Error('Total do SPX mudou durante a consulta. Resultado parcial.');
      const expected=Math.min(LT_PAGE_SIZE,Math.max(0,state.total-(page-1)*LT_PAGE_SIZE));
      if(data.list.length!==expected)
        throw Error('Página '+page+' incompleta: '+data.list.length+' de '+expected+' BRs.');
      addLTOrders(state,data.list);
      state.processed+=data.list.length;
      state.pagesDone++;
      updateLTProgress();
    };
    try {
      const first=await fetchLTPage(1,signal);
      addPage(1,first);
      let next=2;
      async function worker(){
        while(!signal.aborted){
          const page=next++;
          if(page>state.pagesExpected)break;
          try {
            const data=await fetchLTPage(page,signal);
            if(signal.aborted)break;
            addPage(page,data);
          }catch(error){
            if(!state.error)state.error='Página '+page+': '+String(error?.message||error);
            state.controller.abort();
            break;
          }
          if(!signal.aborted)await new Promise(done=>setTimeout(done,250));
        }
      }
      await Promise.all([worker(),worker()]);
      state.complete=!signal.aborted&&state.pagesDone===state.pagesExpected&&
        state.processed===state.total&&state.duplicates===0&&state.conflicts===0;
      if(!state.complete&&!state.error)
        state.error=state.duplicates>0
          ? 'BRs repetidos entre páginas; conferir integridade.'
          : 'Pesquisa não concluída.';
    }catch(error){
      if(!state.error)state.error=String(error?.message||error);
      state.complete=false;
    }finally{
      state.running=false;
      ltUI.search.disabled=false;
      ltUI.stop.disabled=true;
      updateLTStatusFilter();
      renderLTResults();
      updateLTProgress();
      ltUI.feedback.textContent=state.complete
        ?'Pesquisa concluída: '+state.groups.size+' LTs. BRs únicos por LT conferidos.'
        :'Resultado PARCIAL / INCOMPLETO: '+(state.error||'Pesquisa interrompida')+
          '. Não use as quantidades como totais definitivos.';
    }
  }
  ltUI.search.onclick=scanLTs;

  search.onclick = async () => {
    const codes = [...new Set(input.value.toUpperCase().match(/\bTO(?=[A-Z0-9]*\d)[A-Z0-9]+\b/g) || [])];
    if (!codes.length) {
      message.textContent = 'Informe pelo menos um número de TO.';
      return;
    }
    input.disabled = search.disabled = all.disabled = true;
    message.textContent = '';
    results.replaceChildren();
    groups = codes.map(createGroup);
    groups[0].row.open = groups.length === 1;
    let next = 0, finished = 0, total = 0, errors = 0;
    function update() {
      find('footer').textContent = finished + '/' + groups.length + ' TOs processadas · ' + total +
        ' BRs encontrados · ' + errors + ' TO(s) incompleta(s)';
    }
    async function worker() {
      while (next < groups.length) {
        const group = groups[next++];
        await collect(group);
        finished++;
        total += group.ids.size;
        if (!group.complete) errors++;
        update();
      }
    }
    update();
    try {
      await Promise.all([worker(), worker(), worker()]);
      all.textContent = errors ? 'Copiar BRs disponíveis (parcial)' : 'Copiar todos os BRs';
      all.disabled = !total;
    } finally {
      input.disabled = search.disabled = false;
    }
  };
})();
