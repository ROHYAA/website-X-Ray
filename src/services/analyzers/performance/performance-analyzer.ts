import { Finding } from '../../../types/analysis';

export interface PerformanceMetric {
  name: string;
  value: number | null;
  unit?: string;
}

export interface PerformanceAnalysis {
  score: number;
  metrics: PerformanceMetric[];
  findings: Finding[];
}

function safeNumber(n: any): number | null {
  return typeof n === 'number' && isFinite(n) ? n : null;
}

export function analyzePerformance(): PerformanceAnalysis {
  const perf = window.performance;
  const metrics: PerformanceMetric[] = [];
  const findings: Finding[] = [];

  try {
    const nav = (perf.getEntriesByType('navigation')[0] as PerformanceNavigationTiming) || null;
    const resources = perf.getEntriesByType('resource') as PerformanceResourceTiming[];

    const domContentLoaded = nav ? safeNumber(nav.domContentLoadedEventEnd) : null;
    const loadEvent = nav ? safeNumber(nav.loadEventEnd) : null;

    if (domContentLoaded !== null) metrics.push({ name: 'DOMContentLoaded', value: domContentLoaded / 1000, unit: 's' });
    if (loadEvent !== null) metrics.push({ name: 'LoadEvent', value: loadEvent / 1000, unit: 's' });

    // First Contentful Paint & Largest Contentful Paint via PerformancePaintTiming if available
    const fcpEntry = (perf.getEntriesByName('first-contentful-paint')[0] as PerformanceEntry) || null;
    if (fcpEntry) metrics.push({ name: 'FCP', value: safeNumber(fcpEntry.startTime) ? (fcpEntry.startTime / 1000) : null, unit: 's' });

    // Resource counts and sizes
    const totalResources = resources.length;
    metrics.push({ name: 'ResourceCount', value: totalResources });

    const jsResources = resources.filter((r) => r.initiatorType === 'script' || (r.name && r.name.match(/\.js(\?|$)/i))).length;
    const cssResources = resources.filter((r) => r.initiatorType === 'link' || (r.name && r.name.match(/\.css(\?|$)/i))).length;
    const imgResources = resources.filter((r) => r.initiatorType === 'img' || (r.name && r.name.match(/\.(png|jpg|jpeg|gif|webp|svg)(\?|$)/i))).length;
    const fontResources = resources.filter((r) => r.initiatorType === 'font' || (r.name && r.name.match(/\.(woff|woff2|ttf|otf)(\?|$)/i))).length;

    metrics.push({ name: 'JSResources', value: jsResources });
    metrics.push({ name: 'CSSResources', value: cssResources });
    metrics.push({ name: 'ImageResources', value: imgResources });
    metrics.push({ name: 'FontResources', value: fontResources });

    // Large images detection (transferSize when available)
    const largeImages = resources.filter((r) => (r.name.match(/\.(png|jpg|jpeg|gif|webp|svg)(\?|$)/i)) && (r.transferSize && r.transferSize > 500 * 1024));
    if (largeImages.length) {
      findings.push({
        id: 'perf-large-images',
        category: 'performance',
        severity: 'medium',
        title: 'Large images detected',
        description: `${largeImages.length} images larger than 500 KB detected (based on transferSize).`,
        evidence: largeImages.slice(0, 5).map((r) => r.name).join('\n'),
        recommendation: 'Compress, resize, or use responsive images (srcset) and lazy loading for offscreen images.'
      });
    }

    // Too many JS resources
    if (jsResources > 50) {
      findings.push({
        id: 'perf-many-js',
        category: 'performance',
        severity: 'high',
        title: 'Large number of JavaScript resources',
        description: `${jsResources} JavaScript resources detected.`,
        evidence: `Resource count: ${totalResources}`,
        recommendation: 'Audit third-party scripts and combine or lazy-load noncritical scripts.'
      });
    }

    // Missing lazy loading (images without loading="lazy")
    const imgs = Array.from(document.images);
    const nonLazy = imgs.filter((img) => !(img.loading === 'lazy' || img.getAttribute('loading') === 'lazy'));
    if (imgs.length > 0 && nonLazy.length / imgs.length > 0.5) {
      findings.push({
        id: 'perf-images-no-lazy',
        category: 'performance',
        severity: 'medium',
        title: 'Many images without lazy loading',
        description: `${nonLazy.length} of ${imgs.length} images do not use lazy loading.`,
        evidence: nonLazy.slice(0, 5).map((i) => i.src).join('\n'),
        recommendation: 'Add `loading="lazy"` for offscreen images or implement native/in-view lazy loading.'
      });
    }

  } catch (e: any) {
    findings.push({ id: 'perf-error', category: 'performance', severity: 'low', title: 'Performance analyzer error', description: String(e), recommendation: 'Analyzer failed to collect some metrics.' });
  }

  // Simple scoring: base 100 minus penalties
  let score = 100;
  const penalty = findings.reduce((acc, f) => acc + (f.severity === 'high' ? 20 : f.severity === 'medium' ? 10 : f.severity === 'low' ? 5 : 0), 0);
  score = Math.max(10, score - penalty);

  return { score, metrics, findings };
}
