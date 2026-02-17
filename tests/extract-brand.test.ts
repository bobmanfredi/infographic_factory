import { extractBrandFromUrl } from '../scripts/extract-brand';

describe('extractBrandFromUrl', () => {
  it('returns defaults for empty url', async () => {
    const r = await extractBrandFromUrl('');
    expect(r).toBeTruthy();
    expect(r.brandName).toBe('Unknown');
    expect(r.colors).toHaveProperty('bg');
  });
});
