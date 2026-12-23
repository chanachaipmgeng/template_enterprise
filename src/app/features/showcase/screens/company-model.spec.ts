import { COMPANY_TABS, companyTab, isCompanyTab } from './company-model';

describe('company model', () => {
  it('keeps history first and vision second', () => {
    expect(COMPANY_TABS).toEqual(['history', 'vision']);
  });

  it('accepts the two company tabs and falls back to history', () => {
    expect(isCompanyTab('history')).toBe(true);
    expect(isCompanyTab('vision')).toBe(true);
    expect(isCompanyTab('logo')).toBe(false);
    expect(companyTab('vision')).toBe('vision');
    expect(companyTab('')).toBe('history');
    expect(companyTab('other')).toBe('history');
  });
});
