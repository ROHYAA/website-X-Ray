import { Finding } from '../../../types/analysis';

export interface SecurityAnalysis {
  score: number;
  issues: Finding[];
  details: Record<string, any>;
  findings: Finding[];
}

export function analyzeSecurity(): SecurityAnalysis {
  const findings: Finding[] = [];
  const details: Record<string, any> = {};

  const isHttps = window.location.protocol === 'https:';
  details.https = isHttps;
  if (!isHttps) {
    findings.push({
      id: 'security-no-https',
      category: 'security',
      severity: 'high',
      title: 'Page not loaded over HTTPS',
      description: 'This page is served without HTTPS.',
      why: 'Without HTTPS, network traffic can be intercepted or altered, exposing user data and credentials.',
      evidence: `Protocol: ${window.location.protocol}`,
      recommendation: 'Serve the website over HTTPS using a valid TLS certificate.',
      confidence: 'High'
    });
  }

  const cspMeta = document.querySelector('meta[http-equiv="Content-Security-Policy"], meta[name="content-security-policy"]') as HTMLMetaElement | null;
  const hasCsp = !!cspMeta?.content;
  details.csp = hasCsp;
  if (hasCsp) {
    findings.push({
      id: 'security-csp-present',
      category: 'security',
      severity: 'info',
      title: 'Content Security Policy detected',
      description: 'A Content Security Policy is present on the page.',
      evidence: cspMeta?.content || '',
      recommendation: 'Review the CSP regularly and keep it strict to reduce injection risk.',
      confidence: 'High'
    });
  } else {
    findings.push({
      id: 'security-missing-csp',
      category: 'security',
      severity: 'medium',
      title: 'Missing Content Security Policy',
      description: 'No Content Security Policy meta tag was detected.',
      why: 'A CSP helps reduce cross-site scripting and resource injection risks.',
      evidence: 'No CSP meta tag found',
      recommendation: 'Add a strong Content-Security-Policy header or meta directive.',
      confidence: 'High'
    });
  }

  const hstsMeta = document.querySelector('meta[http-equiv="Strict-Transport-Security"]');
  const hasHsts = !!hstsMeta;
  details.hsts = hasHsts;
  if (hasHsts) {
    findings.push({
      id: 'security-hsts-present',
      category: 'security',
      severity: 'info',
      title: 'HSTS detected',
      description: 'A Strict-Transport-Security header is present in page metadata.',
      evidence: hstsMeta?.outerHTML || '',
      recommendation: 'Maintain HSTS configuration to protect HTTPS sessions.',
      confidence: 'High'
    });
  } else {
    findings.push({
      id: 'security-missing-hsts',
      category: 'security',
      severity: 'low',
      title: 'Missing HSTS metadata',
      description: 'No HSTS metadata was found on this page.',
      why: 'HSTS helps prevent protocol downgrade attacks and ensures HTTPS is used consistently.',
      evidence: 'No Strict-Transport-Security meta tag found',
      recommendation: 'Configure HSTS on the web server to enforce HTTPS.',
      confidence: 'Medium'
    });
  }

  let score = 100;
  if (!isHttps) score -= 50;
  if (!hasCsp) score -= 25;
  if (!hasHsts) score -= 15;
  score = Math.max(20, score);

  return { score, issues: findings.map((f) => f.title), details, findings };
}
