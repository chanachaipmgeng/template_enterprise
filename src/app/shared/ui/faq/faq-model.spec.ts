import {
  bigrams,
  categoryCounts,
  faqScore,
  filterFaq,
  faqHighlight,
  matchesQuery,
  normalizeText,
  rankFaq,
  revealCount,
  tagCounts,
  toggleOpenId,
  type FaqItem,
} from './faq-model';

const ITEMS: FaqItem[] = [
  { id: 'a', question: 'How do I reset my password?', answer: 'Open settings and choose Reset password.', category: 'Account', tags: ['password', 'login'] },
  { id: 'b', question: 'Can I export my data?', answer: 'Yes, use the CSV export on any list.', category: 'Data', tags: ['export', 'csv'] },
  { id: 'c', question: 'Why can I not log in?', answer: 'Check your password and your network.', category: 'Account', tags: ['login'] },
  { id: 'd', question: 'วิธีเปลี่ยนรหัสผ่าน', answer: 'ไปที่หน้าตั้งค่า แล้วเลือกเปลี่ยนรหัสผ่าน', category: 'บัญชี', tags: ['รหัสผ่าน'] },
];

describe('faq-model', () => {
  it('normalizes blanks and case', () => {
    expect(normalizeText('  Reset   Password ')).toBe('reset password');
  });

  it('matches when every word is found in the question, answer or tags', () => {
    expect(matchesQuery(ITEMS[0], 'reset password')).toBe(true);
    expect(matchesQuery(ITEMS[0], 'reset export')).toBe(false);
    expect(matchesQuery(ITEMS[1], 'CSV')).toBe(true);
    expect(matchesQuery(ITEMS[0], '   ')).toBe(true);
  });

  it('filters by query, tag and category together', () => {
    expect(filterFaq(ITEMS, {}).length).toBe(4);
    expect(filterFaq(ITEMS, { tag: 'login' }).map((i) => i.id)).toEqual(['a', 'c']);
    expect(filterFaq(ITEMS, { tag: 'login', query: 'network' }).map((i) => i.id)).toEqual(['c']);
    expect(filterFaq(ITEMS, { category: 'Account', query: 'export' })).toEqual([]);
  });

  it('counts tags, most used first', () => {
    const counts = tagCounts(ITEMS);
    expect(counts[0]).toEqual({ tag: 'login', count: 2 });
    expect(tagCounts(ITEMS, 2).length).toBe(2);
  });

  it('counts categories in first-seen order', () => {
    expect(categoryCounts(ITEMS)).toEqual([
      { category: 'Account', count: 2 },
      { category: 'Data', count: 1 },
      { category: 'บัญชี', count: 1 },
    ]);
  });

  it('highlights every word of the query', () => {
    const parts = faqHighlight('How do I reset my password?', 'reset PASSWORD');
    expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(['reset', 'password']);
    expect(parts.map((p) => p.text).join('')).toBe('How do I reset my password?');
  });

  it('returns one plain piece for an empty query and escapes pattern characters', () => {
    expect(faqHighlight('hello', '')).toEqual([{ text: 'hello', hit: false }]);
    expect(() => faqHighlight('a (b) c', '(')).not.toThrow();
    expect(faqHighlight('a (b) c', '(').some((p) => p.hit)).toBe(true);
  });

  it('builds letter pairs', () => {
    expect(bigrams('abc')).toEqual(['ab', 'bc']);
    expect(bigrams('a')).toEqual(['a']);
    expect(bigrams('')).toEqual([]);
  });

  it('ranks the best fit first and drops weak ones', () => {
    const ranked = rankFaq(ITEMS, 'forgot my password reset');
    expect(ranked[0].item.id).toBe('a');
    expect(rankFaq(ITEMS, 'zzzz qqqq')).toEqual([]);
    expect(faqScore(ITEMS[0], '')).toBe(0);
  });

  it('ranks Thai questions that have no spaces', () => {
    const ranked = rankFaq(ITEMS, 'อยากเปลี่ยนรหัสผ่านทำยังไง');
    expect(ranked[0].item.id).toBe('d');
  });

  it('toggles open ids in single and multi mode', () => {
    expect(toggleOpenId([], 'a', false)).toEqual(['a']);
    expect(toggleOpenId(['a'], 'b', false)).toEqual(['b']);
    expect(toggleOpenId(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(toggleOpenId(['a', 'b'], 'a', true)).toEqual(['b']);
    expect(toggleOpenId(['a'], 'a', false)).toEqual([]);
  });

  it('reveals a streamed answer and stops at the end', () => {
    expect(revealCount(100, 0)).toBe(0);
    expect(revealCount(100, 500, 100)).toBe(50);
    expect(revealCount(100, 5000, 100)).toBe(100);
    expect(revealCount(0, 500)).toBe(0);
  });
});
