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
      :host{position:fixed;right:14px;top:14px;z-index:2147483647;width:min(480px,94vw);color:#16263c;font:14px/1.5 system-ui;text-align:left;user-select:text}
      section{display:flex;flex-direction:column;max-height:94vh;background:white;border:1px solid #ced7e2;border-radius:15px;box-shadow:0 12px 42px #13264340;overflow:hidden}
      header,footer,nav{display:flex;align-items:center;gap:10px;padding:12px 16px;flex-wrap:wrap}
      header{background:#192a41;color:white;font-size:19px}
      small{font-size:12px;color:#ccd6e4}
      header button{margin-left:auto;background:transparent;color:white;font-size:21px;padding:0 9px;border:0}
      label{margin:14px 16px 5px;font-weight:600}
      textarea{margin:0 16px;min-height:54px;max-height:20vh;resize:vertical;padding:10px;font:14px/1.5 monospace}
      textarea,button,details{border:1px solid #cbd5df;border-radius:8px}
      button{background:white;color:#19344e;padding:8px 12px;cursor:pointer;font:600 13px system-ui}
      #search{background:#c84212;color:white;border-color:#c84212}
      button:hover{filter:brightness(.94)}
      button:disabled{opacity:.5;cursor:default}
      main{overflow:auto;overscroll-behavior:contain;background:#f3f6fa}
      details{margin:10px 14px;background:white}
      summary{cursor:pointer;padding:12px;font-weight:650;overflow-wrap:anywhere}
      span{display:block;font-weight:500;color:#506176;margin-left:16px}
      .ok{color:#087451}.error{color:#ad3909}
      pre{margin:0;padding:10px 18px;line-height:1.65;border-top:1px solid #e4eaf0}
      details button{margin:0 16px 12px}
      footer:empty,output:empty{display:none}
      output{padding:0 16px 10px;overflow-wrap:anywhere}
    </style>
    <section aria-label="BRs por TO">
      <header><strong>BR/TOs</strong><small>v0.1.0</small><button aria-label="Ocultar">×</button></header>
      <label for="input">Números das TOs</label>
      <textarea id="input" rows="3" placeholder="Cole uma ou mais TOs"></textarea>
      <nav><button id="search">Pesquisar</button><button id="all" disabled>Copiar todos os BRs</button></nav>
      <output role="status"></output>
      <footer></footer><main></main>
    </section>`;
  document.body.append(host);
  const find = selector => root.querySelector(selector);
  const input = find('textarea');
  const search = find('#search');
  const all = find('#all');
  const message = find('output');
  const results = find('main');
  find('header button').onclick = () => { host.hidden = true; };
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
