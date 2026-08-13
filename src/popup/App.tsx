import { useEffect, useState } from 'react';
import { AnalysisResult, Finding } from '../types/analysis';
import FindingsList from './components/FindingsList';
import HistoryList from './components/HistoryList';

const initialMessage = 'Analyze this website';

function App() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(initialMessage);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMessage(initialMessage);
  }, []);

  const startAnalysis = async () => {
    setLoading(true);
    setError(null);
    setMessage('Analyzing...');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome.google.com/webstore')) {
        setError('Cannot analyze this page. Try a normal website.');
        setLoading(false);
        return;
      }

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['contentScript.js']
      });

      setMessage('Reading DOM...');

      // send RUN_ANALYSIS to the content script with retries (handles injection timing)
      const sendRunAnalysis = (attempt = 0): Promise<AnalysisResult> =>
        new Promise((resolve, reject) => {
          chrome.tabs.sendMessage(tab.id!, { type: 'RUN_ANALYSIS' }, (res) => {
            if (chrome.runtime.lastError) {
              // if the content script isn't ready yet, retry a few times
              if (attempt < 4) {
                setTimeout(() => sendRunAnalysis(attempt + 1).then(resolve).catch(reject), 250);
                return;
              }
              reject(chrome.runtime.lastError.message);
              return;
            }
            if (!res) {
              if (attempt < 4) {
                setTimeout(() => sendRunAnalysis(attempt + 1).then(resolve).catch(reject), 250);
                return;
              }
              reject('No response from content script');
              return;
            }
            if (res.type === 'ANALYSIS_ERROR') {
              reject(res.error || 'Analysis failed');
              return;
            }
            if (res.type === 'ANALYSIS_RESULT') {
              resolve(res.payload as AnalysisResult);
              return;
            }
            resolve(res.payload as AnalysisResult);
          });
        });

      const response = await sendRunAnalysis();

      setMessage('Calculating scores...');
      setResult(response);
      setMessage('Analysis Complete');
      try {
        // persist scan history and last scan
        // lazy-import storage util to avoid background errors in test env
        const { saveScan, saveLastScan } = await import('../utils/storage');
        const scanRecord = {
          id: `scan_${Date.now()}`,
          url: response.meta.url,
          title: response.meta.title,
          timestamp: response.meta.timestamp,
          overallScore: response.overall?.score ?? null,
          securityScore: response.overall?.categories.security ?? null,
          performanceScore: response.overall?.categories.performance ?? null,
          seoScore: response.overall?.categories.seo ?? null,
          accessibilityScore: response.overall?.categories.accessibility ?? null,
          result: response
        };
        await saveScan(scanRecord);
        await saveLastScan(scanRecord);
      } catch (e) {
        console.warn('Could not persist scan', e);
      }
    } catch (err) {
      setError(String(err));
      setMessage('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const openReport = async () => {
    try {
      await chrome.tabs.create({ url: chrome.runtime.getURL('report.html') });
    } catch (e) {
      console.warn(e);
    }
  };

  const formatStatus = (score: number | null) => {
    if (score === null) return 'Unknown';
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Needs Attention';
    return 'Poor';
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'high' || severity === 'critical') return '⚠';
    return '✓';
  };

  return (
    <div className="min-h-[320px] max-h-[720px] w-[420px] bg-slate-950 text-slate-100 p-4 font-sans overflow-auto">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Website X-Ray</p>
        <h1 className="mt-2 text-2xl font-semibold">{result ? new URL(result.meta.url).hostname : 'Ready to scan'}</h1>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-500 bg-rose-900/20 p-4 text-sm text-rose-100">
          <strong>⚠ Error</strong>
          <p className="mt-2">{error}</p>
        </div>
      ) : null}

      <div className="space-y-4">
        <button
          className="inline-flex w-full items-center justify-center rounded-2xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={startAnalysis}
          disabled={loading}
        >
          {loading ? 'Analyzing…' : 'Scan Website'}
        </button>

        <HistoryList />

        {message ? (
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-200">
            {message}
          </div>
        ) : null}

        {result ? (
          <section className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4">
            <div className="grid gap-4">
              <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Overall Health</p>
                <div className="mt-3 flex items-end gap-4">
                  <p className="text-5xl font-semibold">{result.overall?.score ?? 'N/A'}</p>
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{formatStatus(result.overall?.score ?? null)}</p>
                    <p className="text-sm text-slate-400">Score / 100</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-sm text-slate-100">
                  <div className="rounded-2xl bg-rose-800/20 p-3 text-center">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Critical</div>
                    <div className="mt-1 text-lg font-semibold">{result.findings.filter((f) => f.severity === 'critical').length}</div>
                  </div>
                  <div className="rounded-2xl bg-orange-800/20 p-3 text-center">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">High</div>
                    <div className="mt-1 text-lg font-semibold">{result.findings.filter((f) => f.severity === 'high').length}</div>
                  </div>
                  <div className="rounded-2xl bg-yellow-800/20 p-3 text-center">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Medium</div>
                    <div className="mt-1 text-lg font-semibold">{result.findings.filter((f) => f.severity === 'medium').length}</div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'Security', score: result.security.score, items: result.security.findings },
                  { label: 'Performance', score: result.performance.score, items: result.performance.findings },
                  { label: 'SEO', score: result.seo.score, items: result.seo.findings },
                  { label: 'Accessibility', score: result.accessibility.score, items: result.accessibility.findings }
                ].map((card) => (
                  <div key={card.label} className="rounded-3xl border border-slate-700 bg-slate-950/90 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{card.label}</p>
                    <p className="mt-2 text-3xl font-semibold">{card.score ?? 'N/A'}</p>
                    <p className="mt-1 text-sm text-slate-400">{formatStatus(card.score ?? null)}</p>
                    <ul className="mt-4 space-y-2 text-sm">
                      {card.items.slice(0, 3).map((item) => (
                        <li key={item.id} className="flex items-start gap-2">
                          <span>{getSeverityIcon(item.severity)}</span>
                          <span>{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <FindingsList findings={result.findings} />

              <div className="mt-4 flex gap-2">
                <button className="rounded-lg bg-slate-800 px-3 py-2 text-sm" onClick={openReport}>View Full Report</button>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default App;
