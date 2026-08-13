import { analyzeSeo } from '../seo-analyzer';

describe('SEO analyzer', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    document.title = '';
  });

  it('flags missing title and description', () => {
    document.title = '';
    const res = analyzeSeo();
    expect(res.issues.some(i => i.id === 'seo-missing-title')).toBe(true);
    expect(res.issues.some(i => i.id === 'seo-missing-description')).toBe(true);
  });

  it('detects canonical and viewport', () => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', 'https://example.com');
    document.head.appendChild(link);
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'viewport');
    meta.setAttribute('content', 'width=device-width');
    document.head.appendChild(meta);
    document.title = 'Hello';
    const res = analyzeSeo();
    expect(res.issues.some(i => i.id === 'seo-missing-canonical')).toBe(false);
    expect(res.issues.some(i => i.id === 'seo-missing-viewport')).toBe(false);
  });
});
