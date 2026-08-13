import { Detection, detectFrontend } from './frontend-detector';

export interface TechnologyDetection {
  name: string;
  category: string;
  confidence: number;
  evidence: string[];
}

export function detectTechnologies(): TechnologyDetection[] {
  const results: TechnologyDetection[] = [];

  const frontend = detectFrontend();
  frontend.forEach((d) => results.push({ name: d.name, category: d.category || 'frontend', confidence: d.confidence, evidence: d.evidence }));

  // CSS frameworks (Tailwind / Bootstrap) via class name hints
  const cssEvidence: { name: string; evidence: string[]; confidence: number }[] = [];
  const classList = Array.from(document.documentElement.classList).join(' ');
  if (classList.includes('tw-') || classList.match(/(^|\s)bg-[a-z0-9-]+/)) cssEvidence.push({ name: 'Tailwind CSS', evidence: ['Tailwind-like utility classes on <html>'], confidence: 70 });
  if (document.querySelector('[class*="container"], [class*="row"], [class*="col-"]')) cssEvidence.push({ name: 'Bootstrap', evidence: ['Bootstrap-like class names found'], confidence: 60 });

  cssEvidence.forEach((c) => results.push({ name: c.name, category: 'css', confidence: c.confidence, evidence: c.evidence }));

  // Analytics / third-party quick scan via script srcs
  const scripts = Array.from(document.scripts).map((s) => s.src).filter(Boolean) as string[];
  const analyticsFound: { name: string; evidence: string[] }[] = [];
  scripts.forEach((src) => {
    if (src.includes('googletagmanager') || src.includes('google-analytics') || src.includes('gtag')) analyticsFound.push({ name: 'Google Analytics', evidence: [src] });
    if (src.includes('hotjar')) analyticsFound.push({ name: 'Hotjar', evidence: [src] });
    if (src.includes('mixpanel')) analyticsFound.push({ name: 'Mixpanel', evidence: [src] });
  });
  analyticsFound.forEach((a) => results.push({ name: a.name, category: 'analytics', confidence: 85, evidence: a.evidence }));

  return results;
}
