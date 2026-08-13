import { analyzeAccessibility } from '../accessibility-analyzer';

describe('Accessibility analyzer', () => {
  beforeEach(() => {
    document.documentElement.lang = '';
    document.body.innerHTML = '';
  });

  it('flags missing lang and unlabeled controls', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    const res = analyzeAccessibility();
    expect(res.issues.some(i => i.id === 'a11y-missing-lang')).toBe(true);
    expect(res.issues.some(i => i.id === 'a11y-unlabeled-controls')).toBe(true);
  });
});
