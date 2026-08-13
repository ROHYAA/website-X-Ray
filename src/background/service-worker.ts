chrome.runtime.onInstalled.addListener(() => {
  console.log('Website X-Ray service worker installed');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'PING') {
    sendResponse({ type: 'PONG' });
  }
});
