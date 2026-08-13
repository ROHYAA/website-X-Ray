import { runPageAnalysis } from './analyzers/page-analyzer';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'RUN_ANALYSIS') {
    runPageAnalysis()
      .then((result) => sendResponse({ type: 'ANALYSIS_RESULT', payload: result }))
      .catch((error) => sendResponse({ type: 'ANALYSIS_ERROR', error: String(error) }));
    return true;
  }
});
