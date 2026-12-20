import { localeSignal, setLocale, t } from './i18n';

describe('i18n', () => {
  afterEach(() => {
    setLocale('th');
  });

  it('returns Thai copy by default', () => {
    setLocale('th');
    expect(t('loginTitle')).toBe('เข้าสู่ระบบ');
    expect(localeSignal()).toBe('th');
  });

  it('switches shell copy to English', () => {
    setLocale('en');
    expect(t('loginTitle')).toBe('Sign in');
    expect(t('navSettings')).toBe('Settings');
    expect(t('homeTitle')).toBe('Home');
    expect(t('recordsTitle')).toBe('Records');
    expect(document.documentElement.lang).toBe('en');
  });
});
