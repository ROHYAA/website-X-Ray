import React from 'react';

type Finding = {
  id: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description?: string;
};

const severityLabel: Record<string, { label: string; style: string }> = {
  critical: { label: 'Critical', style: 'bg-rose-800/20 text-rose-200' },
  high: { label: 'High', style: 'bg-orange-800/20 text-orange-200' },
  medium: { label: 'Medium', style: 'bg-yellow-800/20 text-yellow-200' },
  low: { label: 'Low', style: 'bg-sky-800/20 text-sky-200' },
  info: { label: 'Info', style: 'bg-slate-700/20 text-slate-200' }
};

export default function FindingsList({ findings }: { findings: Finding[] }) {
  const counts = findings.reduce((acc: Record<string, number>, f) => {
    acc[f.severity] = (acc[f.severity] || 0) + 1;
    return acc;
  }, {});

  if (findings.length === 0) {
    return (
      <div className="mt-4 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-sm text-slate-300">
        <h3 className="text-sm font-semibold">Findings</h3>
        <p className="mt-2">No findings were detected for this scan.</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Findings</h3>
        <span className="text-xs uppercase tracking-[0.3em] text-slate-500">{findings.length} items</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-2 text-sm">
        <div className="px-3 py-2 rounded-xl bg-rose-800/30">🔴 Critical: {counts['critical'] || 0}</div>
        <div className="px-3 py-2 rounded-xl bg-orange-800/20">🟠 High: {counts['high'] || 0}</div>
        <div className="px-3 py-2 rounded-xl bg-yellow-800/20">🟡 Medium: {counts['medium'] || 0}</div>
        <div className="px-3 py-2 rounded-xl bg-sky-800/20">🔵 Low: {counts['low'] || 0}</div>
        <div className="px-3 py-2 rounded-xl bg-slate-700/20">ℹ Info: {counts['info'] || 0}</div>
      </div>

      <ul className="mt-3 space-y-2 max-h-48 overflow-auto text-sm">
        {findings.map((f) => (
          <li key={f.id} className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-xs text-slate-400">{f.category}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${severityLabel[f.severity].style}`}>
                {severityLabel[f.severity].label}
              </span>
            </div>
            {f.description ? <p className="mt-3 text-xs leading-5 text-slate-300">{f.description}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
