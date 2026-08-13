import { AnalysisResult, Finding } from '../../types/analysis';
import { redactUrl } from '../../utils/url';
import { detectTechnologies } from '../../services/analyzers/technology/technology-detector';
import { analyzePerformance } from '../../services/analyzers/performance/performance-analyzer';
import { analyzeSeo } from '../../services/analyzers/seo/seo-analyzer';
import { analyzeAccessibility } from '../../services/analyzers/accessibility/accessibility-analyzer';
import { analyzeSecurity } from '../../services/analyzers/security/security-analyzer';
import { analyzeNetwork } from '../../services/analyzers/network/network-analyzer';

  // redaction util moved to src/utils/url.ts

export async function runPageAnalysis(): Promise<AnalysisResult> {
  const url = window.location.href;
  const title = document.title || 'Untitled page';

  const result: AnalysisResult = {
    meta: { url, title, timestamp: Date.now() },
    technology: { score: null, frontend: [], backend: [], css: [], analytics: [], cdn: [], evidence: [] },
    performance: { score: null, metrics: {}, issues: [], findings: [] },
    security: { score: null, issues: [], findings: [] },
    seo: { score: null, issues: [], findings: [] },
    accessibility: { score: null, issues: [], findings: [] },
    network: { requests: [], summary: {} },
    privacy: { score: null, issues: [] },
    overall: { score: null, issues: [], categories: { security: null, performance: null, seo: null, accessibility: null, technology: null } },
    findings: []
  };

  // Run analyzers in isolation
  try {
    const tech = detectTechnologies();
    const confidences = tech.map((t) => t.confidence);
    const avgConfidence = confidences.length ? Math.round(confidences.reduce((sum, value) => sum + value, 0) / confidences.length) : 0;
    result.technology.score = avgConfidence;
    result.technology.evidence = tech.flatMap((t) => t.evidence || []);

    tech.forEach((t) => {
      const entry = `${t.name} (${t.confidence}%)`;
      if (t.category === 'frontend') result.technology.frontend.push(entry);
      else if (t.category === 'css') result.technology.css.push(entry);
      else if (t.category === 'analytics') result.technology.analytics.push(entry);
      else result.technology.frontend.push(entry);
    });
  } catch (e) {
    result.findings.push({ id: 'tech-error', category: 'technology', severity: 'low', title: 'Technology detector error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  try {
    const perf = analyzePerformance();
    result.performance.score = perf.score;
    result.performance.metrics = Object.fromEntries(perf.metrics.map((m) => [m.name, m.value]));
    result.performance.issues = perf.findings.map((f) => f.title);
    result.performance.findings = perf.findings;
    result.findings.push(...perf.findings as Finding[]);
  } catch (e) {
    result.findings.push({ id: 'perf-error', category: 'performance', severity: 'low', title: 'Performance analyzer error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  try {
    const security = analyzeSecurity();
    result.security.score = security.score;
    result.security.issues = security.findings.map((f) => f.title);
    result.security.findings = security.findings;
    result.findings.push(...security.findings as Finding[]);
  } catch (e) {
    result.findings.push({ id: 'security-error', category: 'security', severity: 'low', title: 'Security analyzer error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  try {
    const seo = analyzeSeo();
    result.seo.score = seo.score;
    result.seo.issues = seo.issues.map((i) => i.title);
    result.seo.findings = seo.findings;
    result.findings.push(...seo.findings as Finding[]);
  } catch (e) {
    result.findings.push({ id: 'seo-error', category: 'seo', severity: 'low', title: 'SEO analyzer error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  try {
    const a11y = analyzeAccessibility();
    result.accessibility.score = a11y.score;
    result.accessibility.issues = a11y.issues.map((i) => i.title);
    result.accessibility.findings = a11y.findings;
    result.findings.push(...a11y.findings as Finding[]);
  } catch (e) {
    result.findings.push({ id: 'a11y-error', category: 'accessibility', severity: 'low', title: 'Accessibility analyzer error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  // Network/resources via dedicated analyzer
  try {
    const net = analyzeNetwork();
    result.network.requests = net.requests.map((r) => ({ url: r.url, type: r.type, status: undefined, size: r.size }));
    result.network.summary = net.summary;
    net.apiEndpoints.slice(0, 10).forEach((ep) => {
      result.findings.push({ id: `api-${ep}`, category: 'network', severity: 'info', title: `API endpoint detected: ${ep}`, description: '', recommendation: 'Review API endpoints for sensitive data exposure.' });
    });
  } catch (e) {
    result.findings.push({ id: 'net-error', category: 'network', severity: 'low', title: 'Network analyzer error', description: String(e), recommendation: 'Analyzer failed.' });
  }

  const severityOrder: Record<string, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    info: 4
  };

  const seenFindings = new Set<string>();
  result.findings = result.findings
    .filter((finding) => {
      if (seenFindings.has(finding.id)) return false;
      seenFindings.add(finding.id);
      return true;
    })
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const categories = {
    security: result.security.score,
    performance: result.performance.score,
    seo: result.seo.score,
    accessibility: result.accessibility.score,
    technology: result.technology.score
  };

  const weightedSum =
    ((categories.security ?? 0) * 0.3) +
    ((categories.performance ?? 0) * 0.25) +
    ((categories.seo ?? 0) * 0.2) +
    ((categories.accessibility ?? 0) * 0.15) +
    ((categories.technology ?? 0) * 0.1);

  result.overall = {
    score: Math.round(weightedSum),
    issues: result.findings.slice(0, 6).map((f) => f.title),
    categories
  };

  return result;
}
