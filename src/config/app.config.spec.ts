import { parseCorsOrigins } from './app.config';

describe('parseCorsOrigins', () => {
  it('returns true when unset or wildcard', () => {
    expect(parseCorsOrigins(undefined)).toBe(true);
    expect(parseCorsOrigins('')).toBe(true);
    expect(parseCorsOrigins('*')).toBe(true);
  });

  it('includes configured origins and allows Vercel preview deployments', () => {
    const origins = parseCorsOrigins(
      'https://birajbuddhacharya.com.np, http://localhost:3000',
    );
    expect(Array.isArray(origins)).toBe(true);
    const list = origins as (string | RegExp)[];
    expect(list).toContain('https://birajbuddhacharya.com.np');
    expect(list).toContain('http://localhost:3000');

    const previewRegex = list.find((o): o is RegExp => o instanceof RegExp);
    expect(previewRegex).toBeDefined();
    expect(
      previewRegex!.test(
        'https://portfolio-git-fix-analytics-dashboar-10e7c5-otakugod0s-projects.vercel.app',
      ),
    ).toBe(true);
    expect(previewRegex!.test('https://evil.vercel.app')).toBe(false);
    expect(previewRegex!.test('https://portfolio-evil.vercel.app')).toBe(false);
  });
});
