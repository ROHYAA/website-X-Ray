import { redactUrl } from '../url';

describe('redactUrl', () => {
  it('redacts sensitive query params', () => {
    const u = 'https://example.com/api/user?token=abc123&user=1';
    const out = redactUrl(u);
    expect(out).toContain('token=REDACTED');
    expect(out).toContain('user=1');
  });
});
