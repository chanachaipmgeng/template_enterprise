import { escapeHtml, escapeXml } from './escape';

describe('escape', () => {
  it('escapes the five markup characters', () => {
    expect(escapeHtml(`a <b> & "c" 'd'`)).toBe('a &lt;b&gt; &amp; &quot;c&quot; &#39;d&#39;');
  });

  it('escapes an ampersand once, before the entities it creates', () => {
    expect(escapeHtml('&lt;')).toBe('&amp;lt;');
  });

  it('leaves plain and Thai text alone', () => {
    expect(escapeHtml('สวัสดี 123')).toBe('สวัสดี 123');
  });

  it('escapeXml matches escapeHtml', () => {
    expect(escapeXml(`<g id="x">&'`)).toBe(escapeHtml(`<g id="x">&'`));
  });
});