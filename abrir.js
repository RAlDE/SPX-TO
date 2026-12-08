chrome.action.onClicked.addListener(async tab => {
  const tabId = tab.id;
  try {
    if (!tab.url?.startsWith('https://spx.shopee.com.br/')) throw Error('Abra o portal SPX');
    await chrome.scripting.executeScript({target: {tabId}, files: ['painel.js']});
    await chrome.action.setBadgeText({tabId, text: ''});
  } catch (error) {
    await chrome.action.setBadgeText({tabId, text: 'SPX?'});
    await chrome.action.setTitle({tabId, title: error.message});
  }
});
