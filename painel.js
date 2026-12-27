// SPX-TO-MODULE:0.2.0
(() => {
  if (location.origin !== 'https://spx.shopee.com.br') return;
  const panelVersion = '0.2.0';
  const existing = document.getElementById('spx-br-to-panel');
  if (existing) {
    if (existing.dataset.spxToVersion === panelVersion) {
      existing.hidden = !existing.hidden;
      return;
    }
    const busy = existing.shadowRoot?.querySelector('#search')?.disabled ||
      existing.shadowRoot?.querySelector('#lt-search')?.disabled;
    if (busy) {
      existing.hidden = false;
      const message = existing.shadowRoot?.querySelector('#lt-feedback') ||
        existing.shadowRoot?.querySelector('output');
      if (message) message.textContent =
        'Nova versão disponível. Conclua ou pare a pesquisa antes de atualizar.';
      return;
    }
    existing.remove();
  }
  const host = document.createElement('div');
  host.id = 'spx-br-to-panel';
  host.dataset.spxToVersion = panelVersion;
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
      #lt-results .lt-summary-row{display:flex;flex-direction:column;gap:4px;margin:8px 14px;padding:10px;background:#1b1b1b;border:1px solid #454545;border-radius:8px;overflow-wrap:anywhere}
      #lt-results .lt-summary-row strong{color:#fff}
      #lt-results .lt-summary-row span{margin:0;color:#d1d5db;font-size:12px}
      #lt-results .lt-summary-row .lt-time{color:#ffbf91}
      #lt-results .lt-summary-row .lt-pending{color:#ffb199}
      #lt-results .lt-summary-row .lt-status-label{color:#e7d3c3}
      #lt-input{width:auto;min-height:56px;max-height:12vh;margin:4px 14px 8px;resize:vertical;background:#080808;border:1px solid #454545;border-radius:8px;color:#fafafa;padding:9px;font:12px/1.35 monospace}
      #lt-mode .lt-input-label{margin:7px 14px 0;font-size:12px}
      #lt-mode .hint{line-height:1.4}
      #lt-progress{padding:7px 14px;color:#ffbf91;font-size:12px;display:block}
    </style>
    <section aria-label="BRs por TO">
      <header title="Arraste para mover"><strong>BR/TOs</strong><small>v0.2.0</small><button title="Ocultar" aria-label="Ocultar">×</button></header>
      <nav id="mode-tabs" aria-label="Consultas disponíveis"><button id="tab-to" aria-pressed="true">TOs → BRs</button><button id="tab-lt" aria-pressed="false">LTs da roteirização</button></nav>
      <label for="input">Números das TOs</label>
      <textarea id="input" rows="3" placeholder="Cole uma ou mais TOs"></textarea>
      <nav><button id="search">Pesquisar</button><button id="all" disabled>Copiar todos os BRs</button></nav>
      <output role="status"></output>
      <footer></footer><main></main>
      <div id="lt-mode" aria-label="LTs da roteirização">
        <div class="hint">Pesquise todas as LTs disponíveis ou cole uma lista para consultar somente as escolhidas. Exibe LT, quantidade, data e status, sem guardar BRs.</div>
        <label class="lt-input-label" for="lt-input">Cole várias LTs (opcional; vazio pesquisa todas)</label>
        <textarea id="lt-input" rows="3" placeholder="LT0QCN02Q7CZ1&#10;LT0QCN02Q7MO1&#10;LT0QCQ02QBUO1"></textarea>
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


  // LTs: descoberta oficial e consulta por LH ID; sem persistir BRs.
  const LT_DISTINCT='/api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id';
  const LT_LIST='/spx_delivery/admin/delivery/route/collection_pool/list/v2';
  const LT_COUNT=50,LT_MAX_PAGES=2500;
  const LT_FILTERS={min_length:-1,max_length:-1,min_width:-1,max_width:-1,
    min_height:-1,max_height:-1,min_weight:-1,max_weight:-1,
    min_any_dimension:-1,max_any_dimension:-1};
  const ltUI={tabTO:find('#tab-to'),tabLT:find('#tab-lt'),mode:find('#lt-mode'),
    input:find('#lt-input'),search:find('#lt-search'),stop:find('#lt-stop'),copy:find('#lt-copy'),
    filter:find('#lt-filter'),status:find('#lt-status'),feedback:find('#lt-feedback'),
    progress:find('#lt-progress'),results:find('#lt-results')};
  const toContent=[...find('section').children].filter(el=>el!==find('header')&&
    el!==find('#mode-tabs')&&el!==ltUI.mode);
  function setMode(mode){
    const isLT=mode==='lt';
    toContent.forEach(el=>el.style.display=isLT?'none':'');
    ltUI.mode.classList.toggle('active',isLT);
    ltUI.tabTO.setAttribute('aria-pressed',String(!isLT));
    ltUI.tabLT.setAttribute('aria-pressed',String(isLT));
  }
  ltUI.tabTO.onclick=()=>setMode('to');
  ltUI.tabLT.onclick=()=>setMode('lt');
  const normalizeLT=v=>String(v??'').trim().toUpperCase();
  // Rótulos observados nas telas SPX (15/36/880), e mapeamentos públicos
  // de order_status (1/64/65). Para códigos desconhecidos, NÃO inventar nome.
  const STATUS_NAMES=Object.freeze({
    '1':'LMHub_Received',
    '15':'SOC_LHTransporting',
    '36':'SOC_LHTransported',
    '64':'Return_SOC_LHTransport',
    '65':'Return_SOC_LHTransported',
    '880':'LMHub_LHArrived'
  });
  const statusLabel=s=>STATUS_NAMES[String(s)]||'Status não identificado';
  // Apenas estados de transporte LH podem estabelecer a data.
  // Chegada ao hub (880) e status desconhecidos não comprovam a entrada LH.
  const LH_TRANSPORT_STATUSES=new Set(['15','36','64','65']);
  // Aceita colagem por linha, espaços, vírgulas ou texto copiado do SPX.
  // Remove LTs repetidas; rejeita textos inválidos sem disparar busca global.
  function parseLTInput(text){
    const found=String(text||'').toUpperCase().match(/\bLT[A-Z0-9]+\b/g)||[];
    return [...new Set(found)];
  }
  const LT_INPUT_LIMIT=500;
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

  function hashBR(text){
    let a=2166136261,b=0x9e3779b9;
    for(let i=0;i<text.length;i++){
      const c=text.charCodeAt(i);
      a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519);
    }
    return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
  }
  const makeGroup=code=>({code,total:null,checked:false,date:0,
    counts:new Map(),hashes:new Map(),scanned:0,pages:0,done:0,issue:'',drift:false,
    validLHTimeCount:0,ignoredOtherStatusTimeCount:0});
  const newLTState=()=>({groups:new Map(),codes:[],running:false,complete:false,
    countDone:0,pagesDone:0,listLimited:false,listChanged:false,error:'',controller:null});
  let ltData=newLTState();
  function clearHashes(g){if(g.hashes){g.hashes.clear();g.hashes=null;}}
  function ingestPage(g,page,data){
    if(g.total===null){
      g.total=data.total;g.pages=Math.max(1,Math.ceil(g.total/LT_COUNT));
      if(g.pages>LT_MAX_PAGES)throw Error('LT excedeu limite de páginas');
    }
    if(data.total!==g.total)g.drift=true;
    const expected=Math.min(LT_COUNT,Math.max(0,g.total-(page-1)*LT_COUNT));
    if(data.list.length!==expected)g.issue='Página '+page+' incompleta';
    if(!g.issue)for(const item of data.list){
      if(normalizeLT(item?.lh_id)!==g.code){g.issue='LT divergente na resposta';continue;}
      const br=String(item?.shipment_id??'').trim().toUpperCase();
      if(!/^BR[A-Z0-9]+$/.test(br)){g.issue='BR inválido na resposta';continue;}
      const key=hashBR(br),status=item?.tracking_status==null?'?':String(item.tracking_status);
      const previous=g.hashes.get(key);
      if(previous!==undefined){
        g.issue=previous!==status?'Status mudou entre páginas':'BR repetido entre páginas';
        continue;
      }
      g.hashes.set(key,status);g.scanned++;
      g.counts.set(status,(g.counts.get(status)||0)+1);
      const timestamp=parseLHTransportTime(item?.lh_transported_time);
      if(timestamp){
        if(LH_TRANSPORT_STATUSES.has(status)){
          g.validLHTimeCount++;
          if(!g.date||timestamp<g.date)g.date=timestamp;
        }else{
          g.ignoredOtherStatusTimeCount++;
        }
      }
    }
    g.done++;ltData.pagesDone++;
  }
  function finishGroup(g){
    g.checked=!g.issue&&!g.drift&&g.done===g.pages&&g.scanned===g.total;
    if(!g.checked&&!g.issue)g.issue=g.drift?'Total alterado na consulta':'Verificação incompleta';
    clearHashes(g);
  }
  function viewGroups(){
    const text=normalizeLT(ltUI.filter.value),status=ltUI.status.value;
    return [...ltData.groups.values()].filter(g=>!text||g.code.includes(text))
      .map(g=>({g,q:status?(g.checked?(g.counts.get(status)||0):0):g.total}))
      .filter(x=>x.q!==null&&(!status||x.q>0))
      .sort((a,b)=>b.q-a.q||a.g.code.localeCompare(b.g.code));
  }
  function statusColumns(g,code=''){
    if(!g.checked)return ['Não conferido'];
    const entries=code?[[code,g.counts.get(code)||0]]:
      [...g.counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    return entries.filter(x=>x[1]>0).map(([s,n])=>statusLabel(s)+': '+n);
  }
  function ltDate(g){
    return !g.checked?'a conferir':(g.date?formatLTTransportTime(g.date).split(' ')[0]:'sem entrada');
  }
  function refreshStatus(){
    const chosen=ltUI.status.value,found=new Set();
    for(const g of ltData.groups.values())if(g.checked)
      for(const status of g.counts.keys())found.add(status);
    const list=document.createDocumentFragment();
    const all=document.createElement('option');
    all.value='';all.textContent='Todos os status';list.append(all);
    for(const code of [...found].sort((a,b)=>Number(a)-Number(b)||a.localeCompare(b))){
      const o=document.createElement('option');o.value=code;o.textContent=statusLabel(code);list.append(o);
    }
    ltUI.status.replaceChildren(list);ltUI.status.value=found.has(chosen)?chosen:'';
  }
  function renderLT(){
    const rows=viewGroups(),frag=document.createDocumentFragment();
    for(const {g,q} of rows){
      const row=document.createElement('div');row.className='lt-summary-row';
      const strong=document.createElement('strong');strong.textContent=g.code;
      const qty=document.createElement('span');
      qty.textContent='Quantidade: '+q+' BRs'+(ltUI.status.value?' (de '+g.total+' no total)':'');
      const date=document.createElement('span');date.className='lt-time';
      date.textContent='Data: '+ltDate(g);
      row.append(strong,qty,date);
      for(const value of statusColumns(g,ltUI.status.value)){
        const status=document.createElement('span');
        status.className='lt-status-label';
        status.textContent='Status: '+value;
        row.append(status);
      }
      if(!g.checked){
        const warning=document.createElement('span');warning.className='lt-pending';
        warning.textContent=g.issue?'Parcial: '+g.issue:'Verificando data e status...';
        row.append(warning);
      }
      frag.append(row);
    }
    ltUI.results.replaceChildren(frag);
    if(!rows.length)ltUI.results.textContent='Nenhuma LT encontrada no filtro.';
    ltUI.copy.disabled=!rows.length;
    ltUI.copy.textContent=ltData.complete?'Copiar LTs':'Copiar parcial';
  }
  function progressLT(){
    const done=[...ltData.groups.values()].filter(g=>g.checked).length;
    ltUI.progress.textContent=ltData.countDone+'/'+ltData.codes.length+
      ' quantidades · '+done+'/'+ltData.codes.length+' datas/status conferidos · '+
      ltData.pagesDone+' páginas por LT';
  }
  ltUI.filter.oninput=renderLT;
  ltUI.status.onchange=renderLT;
  ltUI.copy.onclick=async()=>{
    // LT, quantidade, data e UMA COLUNA POR STATUS existente na LT.
    // Ex.: LT... TAB 123 TAB 23/12/2026 TAB SOC_LHTransported: 100 TAB LMHub_LHArrived: 23
    const text=viewGroups().map(({g,q})=>[
      g.code,q,ltDate(g),...statusColumns(g,ltUI.status.value)
    ].join('\t')).join('\n');
    if(!text)return;
    try{
      await navigator.clipboard.writeText(text);
      ltUI.feedback.textContent='Copiado: LT, Quantidade, Data e cada Status em coluna separada.'+
        (ltData.complete?'':' Existem resultados não conferidos.');
    }catch{ltUI.feedback.textContent='Cópia bloqueada pelo navegador.';}
  };
  ltUI.stop.onclick=()=>{
    if(ltData.running){
      ltData.error='Interrompido pelo operador';ltData.controller.abort();
      ltUI.feedback.textContent='Parando consultas; os dados parciais continuam identificados.';
    }
  };
  async function postJSON(endpoint,payload,signal){
    if(signal.aborted)throw Error('Pesquisa interrompida');
    const local=new AbortController(),stop=()=>local.abort();
    signal.addEventListener('abort',stop,{once:true});
    const timeout=setTimeout(()=>local.abort(),30000);
    try{
      const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',
        cache:'no-store',headers:{'Content-Type':'application/json;charset=UTF-8',
        'App':'FMS Portal'},body:JSON.stringify(payload),signal:local.signal});
      if(!response.ok)throw Error('HTTP '+response.status);
      const json=await response.json();
      if(Number(json?.retcode)!==0)throw Error('SPX recusou a consulta');
      return json?.data;
    }finally{clearTimeout(timeout);signal.removeEventListener('abort',stop);}
  }
  async function discoverLTs(signal){
    const data=await postJSON(LT_DISTINCT,{count:LT_COUNT},signal);
    if(!Array.isArray(data?.list)||data.list.length>LT_COUNT)
      throw Error('Lista de LTs inesperada');
    const codes=[...new Set(data.list.map(normalizeLT).filter(v=>/^LT[A-Z0-9]+$/.test(v)))];
    if(!codes.length)throw Error('O filtro LH ID não retornou LTs');
    return {codes,limited:data.list.length===LT_COUNT};
  }
  async function queryLT(g,page,signal){
    const data=await postJSON(LT_LIST,{pageno:page,count:LT_COUNT,lh_id_list:g.code,
      delivery_success_label_list:[],...LT_FILTERS},signal);
    if(!data||!Array.isArray(data.list)||!Number.isSafeInteger(data.total)||
      data.total<0||data.list.length>LT_COUNT)throw Error('Resposta inesperada da LT');
    return data;
  }
  async function queueLT(items,fn,signal){
    let cursor=0;
    async function work(){
      while(!signal.aborted&&cursor<items.length){
        const item=items[cursor++];
        try{await fn(item);}catch(error){
          item.issue=String(error?.message||error).slice(0,150);
          if(/HTTP 403|HTTP 429/.test(item.issue)){
            ltData.error='O SPX interrompeu consultas ('+item.issue+')';ltData.controller.abort();
          }
        }
        if(!signal.aborted)await new Promise(resolve=>setTimeout(resolve,250));
      }
    }
    await Promise.all([work(),work()]);
  }
  async function scanLTs(){
    if(ltData.running)return;
    const rawInput=ltUI.input.value.trim();
    const manualCodes=parseLTInput(rawInput);
    if(rawInput&&!manualCodes.length){
      ltUI.feedback.textContent='Nenhuma LT válida encontrada no texto colado.';
      return;
    }
    if(manualCodes.length>LT_INPUT_LIMIT){
      ltUI.feedback.textContent='Limite de '+LT_INPUT_LIMIT+' LTs por consulta; divida a lista.';
      return;
    }
    const manuallySelected=manualCodes.length>0;
    const state=newLTState();ltData=state;state.running=true;
    state.controller=new AbortController();
    const signal=state.controller.signal;
    ltUI.search.disabled=true;ltUI.stop.disabled=false;ltUI.copy.disabled=true;
    ltUI.input.disabled=true;
    ltUI.results.replaceChildren();
    ltUI.feedback.textContent=manuallySelected?
      'Consultando '+manualCodes.length+' LTs coladas...':'Descobrindo LTs no SPX...';
    try{
      if(manuallySelected){
        state.codes=manualCodes;
        state.listLimited=false;
      }else{
        const discovered=await discoverLTs(signal);
        state.codes=discovered.codes;
        state.listLimited=discovered.limited;
      }
      for(const c of state.codes)state.groups.set(c,makeGroup(c));
      progressLT();
      ltUI.feedback.textContent=state.codes.length+' LTs encontradas. Consultando quantidades atuais...';
      await queueLT([...state.groups.values()],async g=>{
        try{
          const first=await queryLT(g,1,signal);ingestPage(g,1,first);
        }catch(error){
          g.issue=String(error?.message||error).slice(0,150);
          if(/HTTP 403|HTTP 429/.test(g.issue)){
            state.error='SPX recusou novas consultas ('+g.issue+')';state.controller.abort();
          }
        }finally{
          state.countDone++;
          if(g.issue||g.pages<=1)finishGroup(g);
          refreshStatus();renderLT();progressLT();
        }
      },signal);
      if(!signal.aborted){
        ltUI.feedback.textContent='Quantidades obtidas. Conferindo datas e status nas páginas de cada LT...';
        await queueLT([...state.groups.values()].filter(g=>g.hashes!==null),async g=>{
          try{
            for(let page=2;page<=g.pages&&!signal.aborted;page++){
              ingestPage(g,page,await queryLT(g,page,signal));
              if(g.issue||g.drift)break;
              await new Promise(resolve=>setTimeout(resolve,250));
            }
          }catch(error){
            g.issue=String(error?.message||error).slice(0,150);
            if(/HTTP 403|HTTP 429/.test(g.issue)){
              state.error='SPX recusou novas consultas ('+g.issue+')';state.controller.abort();
            }
          }finally{
            finishGroup(g);refreshStatus();renderLT();progressLT();
          }
        },signal);
      }
      if(!signal.aborted&&!manuallySelected){
        try{
          const finalList=await discoverLTs(signal);
          state.listChanged=finalList.codes.slice().sort().join('|')!==
            state.codes.slice().sort().join('|');
        }catch{state.listChanged=true;}
      }
      state.complete=!signal.aborted&&!state.listLimited&&!state.listChanged&&
        [...state.groups.values()].every(g=>g.checked);
    }catch(error){
      if(!state.error)state.error=String(error?.message||error).slice(0,180);
    }finally{
      for(const g of state.groups.values())clearHashes(g);
      state.running=false;ltUI.search.disabled=false;ltUI.stop.disabled=true;
      ltUI.input.disabled=false;
      refreshStatus();renderLT();progressLT();
      const ok=[...state.groups.values()].filter(g=>g.checked).length;
      ltUI.feedback.textContent=state.complete
        ?'Concluído: '+state.codes.length+' LTs com quantidades, datas e status conferidos.'
        :'CONSULTA PARCIAL: '+ok+'/'+state.codes.length+' LTs conferidas. '+
          (state.error|| (state.listLimited?'O filtro de LTs chegou ao limite de 50 opções.':
           state.listChanged?'A lista de LTs mudou durante a consulta.':
           'Os dados incompletos estão sinalizados.'));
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
