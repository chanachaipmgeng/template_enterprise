import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/records')).toBe('/records');
    expect(safeReturnUrl('/catalog/button')).toBe('/catalog/button');
  });

  it('rejects login loops and external targets', () => {
    expect(safeReturnUrl('/login')).toBe('/home');
    expect(safeReturnUrl('https://example.com')).toBe('/home');
    expect(safeReturnUrl('//evil.example')).toBe('/home');
    expect(safeReturnUrl(null)).toBe('/home');
  });
});
