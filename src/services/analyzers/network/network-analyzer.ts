import { PerformanceResourceTiming } from '../../../../../node_modules/typescript/lib/lib.dom';
import { redactUrl } from '../../../utils/url';

export interface NetworkAnalysis {
  requests: Array<{ url: string; type: string; size?: number }>;
  summary: Record<string, number>;
  apiEndpoints: string[];
}

function isApiLike(url: string): boolean {
  return /\/(api|v\d+|graphql)\b/i.test(url) || /\.(json)(\?|$)/i.test(url);
}

export function analyzeNetwork(): NetworkAnalysis {
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const requests = resources.slice(0, 500).map((r) => ({ url: redactUrl(r.name), type: r.initiatorType || 'other', size: r.transferSize }));

  const summary: Record<string, number> = {};
  resources.forEach((r) => {
    const t = r.initiatorType || 'other';
    summary[t] = (summary[t] || 0) + 1;
  });

  const apiSet = new Set<string>();
  resources.forEach((r) => {
    try {
      if (isApiLike(r.name)) {
        const path = new URL(r.name).pathname;
        apiSet.add(path.replace(/\/[0-9a-fA-F\-]{6,}/g, '/:id'));
      }
    } catch (e) {
      // ignore
    }
  });

  return { requests, summary, apiEndpoints: Array.from(apiSet).slice(0, 50) };
}
