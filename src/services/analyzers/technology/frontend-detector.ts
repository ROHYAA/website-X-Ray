export type Detection = { name: string; evidence: string[]; confidence: number; category?: string };

export function detectFrontend(): Detection[] {
  const detections: Detection[] = [];

  // React detection
  const reactEvidence: string[] = [];
  if ((window as any).React) reactEvidence.push('window.React global');
  if ((window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) reactEvidence.push('React DevTools hook');
  if (document.querySelector('[data-reactroot], [data-reactid]')) reactEvidence.push('React data-reactroot/data-reactid attribute');
  if (reactEvidence.length) {
    detections.push({ name: 'React', evidence: reactEvidence, confidence: Math.min(95, 50 + reactEvidence.length * 20), category: 'frontend' });
  }

  // Vue detection
  const vueEvidence: string[] = [];
  if ((window as any).Vue) vueEvidence.push('window.Vue global');
  if (document.querySelector('[data-v-app], [data-v-app-root]')) vueEvidence.push('Vue data-v-app attribute');
  if ((window as any).__VUE_DEVTOOLS_GLOBAL_HOOK__) vueEvidence.push('Vue DevTools hook');
  if (vueEvidence.length) detections.push({ name: 'Vue', evidence: vueEvidence, confidence: 60 + vueEvidence.length * 15, category: 'frontend' });

  // Angular detection (classic/ng)
  const ngEvidence: string[] = [];
  if ((window as any).ng) ngEvidence.push('window.ng global');
  if (document.querySelector('[ng-version], [ng-app]')) ngEvidence.push('ng-version or ng-app attribute');
  if (ngEvidence.length) detections.push({ name: 'Angular', evidence: ngEvidence, confidence: 70, category: 'frontend' });

  // jQuery
  const jqEvidence: string[] = [];
  if ((window as any).jQuery || (window as any).$) jqEvidence.push('window.jQuery / $');
  if (jqEvidence.length) detections.push({ name: 'jQuery', evidence: jqEvidence, confidence: 80, category: 'frontend' });

  // Svelte heuristic: look for svelte styles
  const svelteEvidence: string[] = [];
  if (document.querySelector('style[data-svelte]')) svelteEvidence.push('style[data-svelte]');
  if (svelteEvidence.length) detections.push({ name: 'Svelte', evidence: svelteEvidence, confidence: 65, category: 'frontend' });

  return detections;
}
