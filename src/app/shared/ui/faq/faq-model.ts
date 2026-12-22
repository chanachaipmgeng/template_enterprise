/** Pure helpers for the FAQ blocks. Components keep the state, these keep the rules. */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: readonly string[];
}

export interface FaqTagCount {
  tag: string;
  count: number;
}

export interface FaqCategoryCount {
  category: string;
  count: number;
}

export interface FaqFilter {
  query?: string;
  tag?: string;
  category?: string;
}

export interface FaqRanked {
  item: FaqItem;
  score: number;
}

export interface FaqPart {
  text: string;
  hit: boolean;
}

/** Lower-case and collapse blanks, so "  Reset   Password " and "reset password" compare equal. */
export function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

function queryTokens(query: string): string[] {
  return normalizeText(query)
    .split(' ')
    .filter((token) => token.length > 0);
}

/** True when every word of the query appears in the question, the answer or a tag. */
export function matchesQuery(item: FaqItem, query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = normalizeText([item.question, item.answer, ...item.tags].join(' '));
  return tokens.every((token) => haystack.includes(token));
}

export function filterFaq(items: readonly FaqItem[], filter: FaqFilter): FaqItem[] {
  const { query = '', tag = '', category = '' } = filter;
  return items.filter(
    (item) => (!tag || item.tags.includes(tag)) && (!category || item.category === category) && matchesQuery(item, query),
  );
}

/** Tags with how many questions carry them, most used first, then by name. */
export function tagCounts(items: readonly FaqItem[], limit = Number.POSITIVE_INFINITY): FaqTagCount[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const tag of new Set(item.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}

/** Categories in the order they first appear, with their question counts. */
export function categoryCounts(items: readonly FaqItem[]): FaqCategoryCount[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  return [...counts.entries()].map(([category, count]) => ({ category, count }));
}

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Splits text into pieces so the words of the query can be drawn with a mark. An empty query gives one plain piece. */
export function faqHighlight(text: string, query: string): FaqPart[] {
  const tokens = [...new Set(queryTokens(query))].sort((a, b) => b.length - a.length);
  if (tokens.length === 0 || !text) return [{ text, hit: false }];
  const pattern = new RegExp(`(${tokens.map(escapePattern).join('|')})`, 'i');
  // With one capture group, split puts every match at an odd index.
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, hit: index % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}

/** Pairs of neighbouring letters. Thai has no spaces between words, so pairs are what let a loose question still match. */
export function bigrams(value: string): string[] {
  const text = normalizeText(value).replace(/[\s.,?!"'()-]/g, '');
  if (text.length < 2) return text ? [text] : [];
  const pairs: string[] = [];
  for (let i = 0; i < text.length - 1; i++) pairs.push(text.slice(i, i + 2));
  return pairs;
}

/**
 * How well a question fits an item, from shared letter pairs: the question counts three times, tags twice, the answer once.
 * It is a local stand-in for a language model, so the AI blocks work offline.
 */
export function faqScore(item: FaqItem, query: string): number {
  const wanted = bigrams(query);
  if (wanted.length === 0) return 0;
  const fields: [string, number][] = [
    [item.question, 3],
    [item.tags.join(' '), 2],
    [item.answer, 1],
  ];
  let total = 0;
  for (const [text, weight] of fields) {
    const pool = new Set(bigrams(text));
    total += weight * wanted.filter((pair) => pool.has(pair)).length;
  }
  return total / (wanted.length * 6);
}

/** Best matches for a free-text question, strongest first. Anything below `minScore` is left out. */
export function rankFaq(items: readonly FaqItem[], query: string, limit = 3, minScore = 0.18): FaqRanked[] {
  return items
    .map((item) => ({ item, score: faqScore(item, query) }))
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Toggles one id in the list of open ids. Without `multi`, opening one closes the rest. */
export function toggleOpenId(open: readonly string[], id: string, multi: boolean): string[] {
  if (open.includes(id)) return open.filter((value) => value !== id);
  return multi ? [...open, id] : [id];
}

/** Letters shown after `elapsedMs` of a streamed answer. Always reaches `total`, never goes past it. */
export function revealCount(total: number, elapsedMs: number, charsPerSecond = 90): number {
  if (total <= 0 || elapsedMs <= 0) return 0;
  return Math.min(total, Math.floor((elapsedMs / 1000) * charsPerSecond));
}
