import { Finding } from '../../../types/analysis';

export interface AccessibilityAnalysis {
  score: number;
  issues: Finding[];
  details: Record<string, any>;
}

export function analyzeAccessibility(): AccessibilityAnalysis {
  const issues: Finding[] = [];
  const details: Record<string, any> = {};

  // lang attribute
  const htmlLang = document.documentElement.lang || document.documentElement.getAttribute('lang') || null;
  if (!htmlLang) {
    issues.push({ id: 'a11y-missing-lang', category: 'accessibility', severity: 'medium', title: 'Missing html lang attribute', description: 'The <html> element has no lang attribute.', recommendation: 'Add lang attribute to the <html> tag.' });
  } else details.lang = htmlLang;

  // Images alt
  const imgs = Array.from(document.images);
  const missingAlt = imgs.filter((i) => !(i.getAttribute('alt') && i.getAttribute('alt')!.trim().length > 0));
  if (missingAlt.length > 0) {
    issues.push({ id: 'a11y-images-missing-alt', category: 'accessibility', severity: 'medium', title: 'Images missing alt', description: `${missingAlt.length} images missing alt text.`, evidence: missingAlt.slice(0,5).map(i=>i.src).join('\n'), recommendation: 'Provide meaningful alt attributes for informative images; use empty alt for decorative images.' });
  }

  // Form controls without labels
  const inputs = Array.from(document.querySelectorAll('input, textarea, select')) as HTMLElement[];
  const unlabeled: string[] = [];
  inputs.forEach((el) => {
    if (el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea' || el.tagName.toLowerCase() === 'select') {
      const id = el.getAttribute('id');
      const ariaLabel = el.getAttribute('aria-label');
      const ariaLabelledBy = el.getAttribute('aria-labelledby');
      const hasLabel = !!(id && document.querySelector(`label[for="${id}"]`)) || !!ariaLabel || !!ariaLabelledBy;
      if (!hasLabel) {
        unlabeled.push(el.outerHTML.slice(0, 200));
      }
    }
  });
  if (unlabeled.length > 0) {
    issues.push({ id: 'a11y-unlabeled-controls', category: 'accessibility', severity: 'high', title: 'Form controls without labels', description: `${unlabeled.length} form controls appear to be missing labels or accessible names.`, evidence: unlabeled.slice(0,5).join('\n'), recommendation: 'Ensure inputs have associated <label> or accessible name via aria-label/aria-labelledby.' });
  }

  // Buttons without accessible name
  const buttons = Array.from(document.querySelectorAll('button, [role="button"]')) as HTMLElement[];
  const anonButtons = buttons.filter((b) => !b.textContent || b.textContent.trim().length === 0).filter(b => !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby'));
  if (anonButtons.length > 0) {
    issues.push({ id: 'a11y-button-name', category: 'accessibility', severity: 'medium', title: 'Buttons without accessible name', description: `${anonButtons.length} buttons have no accessible name.`, evidence: anonButtons.slice(0,5).map(b => b.outerHTML.slice(0,200)).join('\n'), recommendation: 'Add visible text or aria-label to buttons.' });
  }

  // Headings reuse from SEO checks could be integrated; here we just capture counts
  const headings = {
    h1: document.querySelectorAll('h1').length,
    h2: document.querySelectorAll('h2').length,
    h3: document.querySelectorAll('h3').length
  };
  details.headings = headings;

  // Simple scoring
  let score = 100;
  issues.forEach((iss) => {
    score -= iss.severity === 'high' ? 30 : iss.severity === 'medium' ? 15 : 5;
  });
  score = Math.max(0, score);

  return { score, issues, details };
}
