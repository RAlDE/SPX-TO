// SPX-TO-MODULE:0.1.3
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
    </style>
    <section aria-label="BRs por TO">
      <header title="Arraste para mover"><strong>BR/TOs</strong><small>v0.1.3</small><button title="Ocultar" aria-label="Ocultar">×</button></header>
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
