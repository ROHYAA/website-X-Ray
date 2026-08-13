import { detectTechnologies } from '../technology-detector';

describe('technology detector', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    document.body.innerHTML = '';
    // clear global hooks
    // @ts-ignore
    delete (window as any).React;
    // @ts-ignore
    delete (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  });

  it('detects React when hook present', () => {
    // @ts-ignore
    (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__ = {};
    const results = detectTechnologies();
    expect(results.some(r => r.name === 'React')).toBe(true);
  });

  it('detects Tailwind via classes', () => {
    document.documentElement.className = 'bg-blue-500';
    const results = detectTechnologies();
    expect(results.some(r => r.name === 'Tailwind CSS')).toBe(true);
  });
});
