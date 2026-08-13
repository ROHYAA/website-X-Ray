import { analyzePerformance } from '../performance-analyzer';

describe('Performance analyzer', () => {
  it('returns metrics and finds large images when transferSize available', () => {
    // Mock performance.getEntriesByType
    // @ts-ignore
    const original = performance.getEntriesByType;
    // @ts-ignore
    performance.getEntriesByType = (type: string) => {
      if (type === 'navigation') return [{ domContentLoadedEventEnd: 1200, loadEventEnd: 2400 }];
      if (type === 'resource') return [
        { name: 'https://example.com/img1.jpg', initiatorType: 'img', transferSize: 600 * 1024 },
        { name: 'https://example.com/script.js', initiatorType: 'script', transferSize: 50 }
      ];
      return [];
    };

    const res = analyzePerformance();
    expect(res.metrics.some(m => m.name === 'ResourceCount')).toBe(true);
    expect(res.findings.some(f => f.id === 'perf-large-images')).toBe(true);

    // restore
    // @ts-ignore
    performance.getEntriesByType = original;
  });
});
