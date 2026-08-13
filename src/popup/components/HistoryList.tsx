import React, { useEffect, useState } from 'react';
import { getHistory, ScanHistoryItem } from '../../utils/storage';

export default function HistoryList() {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    getHistory().then((h) => setHistory(h || []));
  }, []);

  const openScan = async (scan: ScanHistoryItem) => {
    try {
      const { saveLastScan } = await import('../../utils/storage');
      await saveLastScan(scan);
      await chrome.tabs.create({ url: chrome.runtime.getURL('report.html') });
    } catch (e) {
      console.warn(e);
    }
  };

  const clearHistory = async () => {
    try {
      await chrome.storage.local.remove('scanHistory');
      setHistory([]);
    } catch (e) {
      console.warn(e);
    }
  };

  if (history.length === 0) return null;

  return (
    <div className="mt-4 rounded-3xl border border-slate-700 bg-slate-900/80 p-4 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Scan History</h3>
        <button className="text-xs text-slate-400 hover:text-white" onClick={clearHistory}>Clear</button>
      </div>

      <ul className="mt-3 space-y-2">
        {history.slice(0, 6).map((scan) => (
          <li
            key={scan.id}
            className="rounded-2xl border border-slate-700 bg-slate-950/70 p-3"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold text-slate-100">{scan.title || new URL(scan.url).hostname}</div>
                <div className="text-xs text-slate-400">{new Date(scan.timestamp).toLocaleString()}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300">Score: {scan.overallScore ?? 'N/A'}</span>
                <button className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-white" onClick={() => openScan(scan)}>
                  View report
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
