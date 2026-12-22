import type { CardTone } from '../content-card/card-model';
import type { ListGlyphName } from '../list/list-glyph';

/** One suggested or saved prompt. Variants read the fields they draw and ignore the rest. */
export interface PromptCardItem {
  id: string;
  title: string;
  /** The prompt text, or a short description of it. */
  text: string;
  glyph: ListGlyphName;
  tone?: CardTone;
  /** How many times the prompt was used. */
  uses?: number;
  /** Bookmarked by the person. */
  saved?: boolean;
}

/** Picking the chosen card again clears the choice. `''` means nothing is chosen. */
export function toggleChoice(current: string, id: string): string {
  return current === id ? '' : id;
}

/** The cards that match the words in `query` (title or text, any case) and, optionally, only the bookmarked ones. */
export function filterPrompts(items: readonly PromptCardItem[], query: string, savedOnly = false): PromptCardItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    if (savedOnly && !item.saved) return false;
    const haystack = `${item.title} ${item.text}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** Flips the bookmark of one card. The other cards keep their identity. */
export function toggleSaved(items: readonly PromptCardItem[], id: string): PromptCardItem[] {
  return items.map((item) => (item.id === id ? { ...item, saved: !item.saved } : item));
}

/** Counts one more use of a card. */
export function bumpUses(items: readonly PromptCardItem[], id: string): PromptCardItem[] {
  return items.map((item) => (item.id === id ? { ...item, uses: (item.uses ?? 0) + 1 } : item));
}

export function savedCount(items: readonly PromptCardItem[]): number {
  return items.reduce((total, item) => total + (item.saved ? 1 : 0), 0);
}

/** `{name}` placeholders in a message replaced by the given values. */
export function fillText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
