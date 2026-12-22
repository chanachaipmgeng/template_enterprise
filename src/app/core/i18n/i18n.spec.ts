import { en } from './en';
import { localeSignal, setLocale, t } from './index';
import { th } from './th';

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

  describe('dictionaries', () => {
    const thKeys = Object.keys(th).sort();
    const enKeys = Object.keys(en).sort();

    it('has the same keys in Thai and English', () => {
      expect(enKeys).toEqual(thKeys);
    });

    it('has no empty strings', () => {
      const empty = [...Object.entries(th), ...Object.entries(en)].filter(([, value]) => !String(value).trim());
      expect(empty).toEqual([]);
    });

    it('keeps the same {placeholders} in both languages', () => {
      const tokens = (text: string) => (text.match(/\{[A-Za-z0-9_]+\}/g) ?? []).sort();
      const drift = (Object.keys(th) as (keyof typeof th)[]).filter(
        (key) => tokens(th[key]).join() !== tokens(en[key]).join(),
      );
      expect(drift).toEqual([]);
    });
  });
});
