import { Finding } from '../../../types/analysis';

export interface SeoAnalysis {
  score: number;
  issues: Finding[];
  details: Record<string, any>;
}

export function analyzeSeo(): SeoAnalysis {
  const issues: Finding[] = [];
  const details: Record<string, any> = {};

  const title = document.title || '';
  if (!title || title.trim().length === 0) {
    issues.push({ id: 'seo-missing-title', category: 'seo', severity: 'high', title: 'Missing title', description: 'The document title is empty.', recommendation: 'Add a descriptive <title>.' });
  }
  details.title = title;

  const desc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
  const descContent = desc?.content || null;
  if (!descContent) {
    issues.push({ id: 'seo-missing-description', category: 'seo', severity: 'medium', title: 'Missing meta description', description: 'No meta description found.', recommendation: 'Add a concise meta description.' });
  }
  details.description = descContent;

  const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    issues.push({ id: 'seo-missing-canonical', category: 'seo', severity: 'low', title: 'Missing canonical link', description: 'No canonical link found.', recommendation: 'Add a canonical URL to prevent duplicate content issues.' });
  } else details.canonical = canonical.href;

  const viewport = document.querySelector('meta[name="viewport"]') as HTMLMetaElement | null;
  if (!viewport) {
    issues.push({ id: 'seo-missing-viewport', category: 'seo', severity: 'low', title: 'Missing viewport meta', description: 'No viewport meta tag found.', recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> for responsive design.' });
  }

  // Headings
  const h1s = Array.from(document.querySelectorAll('h1'));
  if (h1s.length === 0) {
    issues.push({ id: 'seo-missing-h1', category: 'seo', severity: 'medium', title: 'Missing H1', description: 'No H1 heading found.', recommendation: 'Ensure each page has a single descriptive H1.' });
  } else if (h1s.length > 1) {
    issues.push({ id: 'seo-multiple-h1', category: 'seo', severity: 'medium', title: 'Multiple H1 headings', description: `${h1s.length} H1 headings found.`, recommendation: 'Prefer a single H1 representing the page main topic.' });
  }
  details.h1Count = h1s.length;

  // Images alt
  const imgs = Array.from(document.images);
  const missingAlt = imgs.filter((i) => !i.alt || i.alt.trim() === '');
  if (missingAlt.length > 0) {
    issues.push({ id: 'seo-images-missing-alt', category: 'seo', severity: 'low', title: 'Images missing alt attributes', description: `${missingAlt.length} images missing alt text.`, evidence: missingAlt.slice(0, 5).map((i) => i.src).join('\n'), recommendation: 'Add descriptive alt attributes to images.' });
  }
  details.images = { total: imgs.length, missingAlt: missingAlt.length };

  // Open Graph
  const og = {
    title: !!document.querySelector('meta[property="og:title"]'),
    description: !!document.querySelector('meta[property="og:description"]'),
    image: !!document.querySelector('meta[property="og:image"]')
  };
  details.openGraph = og;

  // Simple scoring
  let score = 100;
  issues.forEach((iss) => {
    score -= iss.severity === 'high' ? 30 : iss.severity === 'medium' ? 15 : 5;
  });
  score = Math.max(0, score);

  return { score, issues, details };
}
