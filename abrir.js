'use strict';

const source = 'https://api.github.com/repos/RAlDE/SPX-TO/contents/painel.js?ref=main';
const running = new Set();

function parsePanel(code) {
  const version = /^\/\/ SPX-TO-MODULE:(\d+\.\d+\.\d+)\r?\n/.exec(code)?.[1];
  if (!version || code.length > 500000 || !code.includes('v' + version)) {
    throw Error('Versão do painel inválida.');
  }
  return {version, code};
}

async function latestPanel() {
  const response = await fetch(source, {
    headers: {Accept:'application/vnd.github.raw+json'},
    credentials:'omit', redirect:'error', cache:'no-store',
    signal:AbortSignal.timeout(7000)
  });
  if (!response.ok) throw Error('GitHub HTTP ' + response.status);
  return parsePanel(await response.text());
}

async function savedPanel() {
  const {lastPanel} = await chrome.storage.local.get('lastPanel');
  if (lastPanel) return parsePanel(lastPanel);
  const bundled = await fetch(chrome.runtime.getURL('painel.js'));
  return parsePanel(await bundled.text());
}

async function show(tabId, panel) {
  // Preserve a consulta aberta até o operador recarregar a página.
  const code = '(() => {\n' +
    'if (location.origin !== "https://spx.shopee.com.br") return "outside";\n' +
    'const version = ' + JSON.stringify(panel.version) + ';\n' +
    'const previous = document.getElementById("spx-br-to-panel");\n' +
    'if (previous && previous.dataset.version !== version) {\n' +
    '  previous.hidden = false;\n' +
    '  return "reload";\n' +
    '}\n' + panel.code + '\n' +
    'const current = document.getElementById("spx-br-to-panel");\n' +
    'if (!current) return "missing";\n' +
    'current.dataset.version = version;\n' +
    'return "ok";\n})()';
  const [frame] = await chrome.userScripts.execute({
    target:{tabId}, world:'USER_SCRIPT', worldId:'spx-to', js:[{code}]
  });
  if (!['ok','reload'].includes(frame?.result)) throw Error('Falha ao abrir o painel.');
  return frame.result;
}

async function badge(tabId, text, title) {
  await chrome.action.setBadgeText({tabId, text});
  await chrome.action.setTitle({tabId, title});
}

chrome.action.onClicked.addListener(async tab => {
  const tabId = tab.id;
  if (running.has(tabId)) return;
  running.add(tabId);
  try {
    if (!tab.url?.startsWith('https://spx.shopee.com.br/')) {
      return await badge(tabId,'SPX','Abra o portal SPX e clique em TO.');
    }
    if (!chrome.userScripts?.execute) {
      return await badge(tabId,'ON?','Ative Permitir scripts de usuário nos detalhes da extensão TO.');
    }
    await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
    await badge(tabId,'…','Conferindo versão no GitHub');
    let panel, result, offline = false;
    try {
      panel = await latestPanel();
      result = await show(tabId, panel);
    } catch {
      offline = true;
      panel = await savedPanel();
      result = await show(tabId, panel);
    }
    if (result === 'reload') {
      await badge(tabId,'F5','Copie os resultados, atualize o SPX com F5 e clique em TO para abrir v' + panel.version);
    } else if (offline) {
      await badge(tabId,'LOC','Falha na atualização. Usando cópia local v' + panel.version);
    } else {
      await chrome.storage.local.set({lastPanel:panel.code});
      await badge(tabId,'','BR/TOs v' + panel.version + ' · Atualizado pelo GitHub');
    }
  } catch (error) {
    await badge(tabId,'ERR','Confira Permitir scripts de usuário e recarregue o SPX. ' + error.message).catch(() => {});
  } finally {
    running.delete(tabId);
  }
});
