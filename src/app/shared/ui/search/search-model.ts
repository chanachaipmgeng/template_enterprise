/** Pure helpers for the search blocks. No Angular or Syncfusion imports, so specs can load them. */

export interface SearchItem {
  id: string;
  label: string;
  subtitle?: string;
  /** Category heading used by `groupSearch`. */
  group?: string;
  iconCss?: string;
  /** Shows an initials avatar instead of an icon. */
  personName?: string;
  /** Matched against the active chip (see `SearchFilterOptions.chip`). */
  tags?: readonly string[];
  /** Opaque payload the caller gets back from `picked`. */
  route?: string;
}

export interface SearchFilterOptions {
  /** Keeps only items whose `tags` include it. Empty or `all` keeps everything. */
  chip?: string;
  limit?: number;
}

export interface SearchGroupBlock {
  group: string;
  entries: { item: SearchItem; index: number }[];
}

export interface TextPart {
  text: string;
  hit: boolean;
}

export const SEARCH_ALL_CHIP = 'all';

function fold(text: string): string {
  return text.normalize('NFC').toLocaleLowerCase();
}

function tokens(query: string): string[] {
  return fold(query).split(/\s+/).filter(Boolean);
}

/** Items matching every word of `query` in label, subtitle, group or tags. Label matches rank first. */
export function filterSearch(items: readonly SearchItem[], query: string, options: SearchFilterOptions = {}): SearchItem[] {
  const words = tokens(query);
  const chip = options.chip && options.chip !== SEARCH_ALL_CHIP ? options.chip : '';
  const scored: { item: SearchItem; rank: number; order: number }[] = [];
  items.forEach((item, order) => {
    if (chip && !item.tags?.includes(chip)) return;
    const label = fold(item.label);
    const haystack = fold([item.label, item.subtitle, item.group, ...(item.tags ?? [])].filter(Boolean).join(' '));
    if (!words.every((word) => haystack.includes(word))) return;
    let rank = 2;
    if (words.length && label.startsWith(words[0])) rank = 0;
    else if (words.length && words.every((word) => label.includes(word))) rank = 1;
    scored.push({ item, rank, order });
  });
  scored.sort((a, b) => a.rank - b.rank || a.order - b.order);
  const limit = options.limit ?? Number.POSITIVE_INFINITY;
  return scored.slice(0, limit).map((entry) => entry.item);
}

/**
 * Splits results into group blocks (first appearance decides the order) and returns the display-order
 * list, so keyboard indexes and `aria-activedescendant` ids follow what the user sees.
 */
export function groupSearch(results: readonly SearchItem[]): { blocks: SearchGroupBlock[]; flat: SearchItem[] } {
  const byGroup = new Map<string, SearchItem[]>();
  for (const item of results) {
    const key = item.group ?? '';
    const list = byGroup.get(key);
    if (list) list.push(item);
    else byGroup.set(key, [item]);
  }
  const blocks: SearchGroupBlock[] = [];
  const flat: SearchItem[] = [];
  for (const [group, items] of byGroup) {
    blocks.push({
      group,
      entries: items.map((item) => {
        flat.push(item);
        return { item, index: flat.length - 1 };
      }),
    });
  }
  return { blocks, flat };
}

/** Text split into plain and matched parts, so templates can wrap hits without `innerHTML`. */
export function highlightParts(text: string, query: string): TextPart[] {
  const words = tokens(query);
  if (!text || !words.length) return [{ text, hit: false }];
  const lowered = text.toLocaleLowerCase();
  // Case folding can change length for a few scripts; skip highlighting rather than mark the wrong span.
  if (lowered.length !== text.length) return [{ text, hit: false }];
  const marks = new Array<boolean>(text.length).fill(false);
  for (const word of words) {
    let from = 0;
    for (;;) {
      const at = lowered.indexOf(word, from);
      if (at < 0) break;
      for (let i = at; i < at + word.length; i++) marks[i] = true;
      from = at + word.length;
    }
  }
  const parts: TextPart[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marks[i] !== marks[start]) {
      parts.push({ text: text.slice(start, i), hit: marks[start] });
      start = i;
    }
  }
  return parts;
}

/** Newest first, case-insensitive dedupe, capped at `max`. Blank queries are ignored. */
export function pushHistory(list: readonly string[], query: string, max = 6): string[] {
  const value = query.trim();
  if (!value) return [...list];
  const key = fold(value);
  return [value, ...list.filter((entry) => fold(entry) !== key)].slice(0, max);
}

export function removeHistory(list: readonly string[], query: string): string[] {
  const key = fold(query.trim());
  return list.filter((entry) => fold(entry) !== key);
}
