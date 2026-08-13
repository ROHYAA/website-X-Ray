import React, { useEffect, useState } from 'react';
import { getLastScan } from '../../utils/storage';

const formatScoreStatus = (score: number | null) => {
  if (score === null || score === undefined) return 'Unknown';
  if (score >= 80) return 'Good';
  if (score >= 60) return 'Needs Attention';
  return 'Poor';
};

export default function Report() {
  const [scan, setScan] = useState<any | null>(null);

  useEffect(() => {
    getLastScan().then((s) => setScan(s));
  }, []);

  if (!scan) return <div className="p-6">No scan available. Run a scan from the popup first.</div>;

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(scan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scan.url ? new URL(scan.url).hostname : 'report'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copySummary = async () => {
    const summaryIssues = scan.result?.findings?.slice(0, 5).map((f: any) => f.title).join(', ') || 'No issues listed.';
    const summary = `Website X-Ray — ${scan.url}\nOverall score: ${scan.overall?.score ?? 'N/A'}\nTop issues: ${summaryIssues}`;
    await navigator.clipboard.writeText(summary);
    alert('Summary copied to clipboard');
  };

  const findings: any[] = scan.result?.findings || [];
  const severityTotals = findings.reduce(
    (acc, item) => {
      acc[item.severity] = (acc[item.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const categoryTotals = findings.reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Website X-Ray — Full Report</h1>
        <p className="text-sm text-slate-400">{scan.url}</p>
        <p className="text-sm text-slate-400">{scan.title}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Overall score</p>
          <p className="mt-3 text-5xl font-semibold">{scan.overall?.score ?? 'N/A'}</p>
          <p className="mt-2 text-sm text-slate-400">{formatScoreStatus(scan.overall?.score ?? null)}</p>
        </div>
        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Scanned</p>
          <p className="mt-3 text-lg font-semibold">{new Date(scan.timestamp).toLocaleString()}</p>
          <p className="mt-2 text-sm text-slate-400">Browser scan metadata</p>
        </div>
        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Total findings</p>
          <p className="mt-3 text-lg font-semibold">{findings.length}</p>
          <p className="mt-2 text-sm text-slate-400">{Math.max(0, findings.length - 5)} additional findings hidden</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {['security', 'performance', 'seo', 'accessibility'].map((category) => (
          <div key={category} className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{category}</p>
            <p className="mt-3 text-3xl font-semibold">{scan.overall?.categories?.[category] ?? 'N/A'}</p>
            <p className="mt-2 text-sm text-slate-400">{formatScoreStatus(scan.overall?.categories?.[category] ?? null)}</p>
            <p className="mt-4 text-sm text-slate-300">{categoryTotals[category] ?? 0} findings in this category</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {['critical', 'high', 'medium', 'low', 'info'].map((severity) => (
          <div key={severity} className="rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-sm">
            <p className="uppercase tracking-[0.2em] text-slate-400">{severity}</p>
            <p className="mt-2 text-2xl font-semibold">{severityTotals[severity] || 0}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white" onClick={downloadJSON}>Download JSON</button>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm" onClick={copySummary}>Copy Summary</button>
      </div>

      <section className="space-y-4">
        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <h2 className="text-xl font-semibold">Top Findings</h2>
          {findings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No findings were detected for this scan.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {findings.slice(0, 6).map((finding) => (
                <li key={finding.id} className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold">{finding.title}</p>
                      <p className="text-xs text-slate-400">{finding.category}</p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                      {finding.severity}
                    </span>
                  </div>
                  {finding.description ? <p className="mt-3 text-sm leading-6 text-slate-300">{finding.description}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <h2 className="text-xl font-semibold">Scan Details</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm text-slate-300">
            <div>
              <p className="text-slate-400">Page title</p>
              <p className="mt-1 text-slate-100">{scan.title || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-slate-400">URL</p>
              <p className="mt-1 text-slate-100 break-all">{scan.url}</p>
            </div>
            <div>
              <p className="text-slate-400">Scan timestamp</p>
              <p className="mt-1 text-slate-100">{new Date(scan.timestamp).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-slate-400">Report note</p>
              <p className="mt-1 text-slate-100">Website X-Ray analysis is based on the current browser page state.</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5">
          <h2 className="text-xl font-semibold">Limitations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
            <li>Analysis depends on the active page DOM and available browser APIs.</li>
            <li>Some website features may be hidden or blocked from content script access.</li>
            <li>Scores are estimates and should be paired with manual review for production decisions.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
