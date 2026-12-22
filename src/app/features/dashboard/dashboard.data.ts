import type { MessageKey } from '../../core/i18n';
import type { ListGlyphName } from '../../shared/ui/list/list-glyph';
import type { Tone } from '../../shared/ui/tone';

export type BudgetCategoryId = 'people' | 'equipment' | 'marketing' | 'training' | 'software' | 'travel';

export interface BudgetCategory {
  id: BudgetCategoryId;
  /** Copy keys, so the card follows the language of the page. */
  labelKey: MessageKey;
  hintKey: MessageKey;
  tone: Tone;
  icon: ListGlyphName;
  /** Budget set for the whole project, in baht. */
  planned: number;
  /** Spend in baht, one entry per entry of `BudgetSnapshot.months`. */
  monthly: readonly number[];
}

export interface BudgetSnapshot {
  year: number;
  /** Zero-based month numbers of the columns of `monthly`. */
  months: readonly number[];
  categories: readonly BudgetCategory[];
}

/** Cards shown on first visit, when the URL has no `cats` value. */
export const DEFAULT_CATEGORIES: readonly BudgetCategoryId[] = ['people', 'equipment', 'marketing', 'software'];

/** Mock snapshot: planned budget is 1,200,000 baht and six months (July to December 2026) are spent. */
export const BUDGET_SEED: BudgetSnapshot = {
  year: 2026,
  months: [6, 7, 8, 9, 10, 11],
  categories: [
    {
      id: 'people',
      labelKey: 'budCatPeople',
      hintKey: 'budCatPeopleHint',
      tone: 'primary',
      icon: 'team',
      planned: 480000,
      monthly: [62000, 64000, 64000, 66000, 66000, 68000],
    },
    {
      id: 'equipment',
      labelKey: 'budCatEquipment',
      hintKey: 'budCatEquipmentHint',
      tone: 'teal',
      icon: 'bag',
      planned: 180000,
      monthly: [38000, 12000, 9000, 22000, 6000, 14000],
    },
    {
      id: 'marketing',
      labelKey: 'budCatMarketing',
      hintKey: 'budCatMarketingHint',
      tone: 'coral',
      icon: 'sparkle',
      planned: 220000,
      monthly: [18000, 26000, 34000, 22000, 30000, 41000],
    },
    {
      id: 'training',
      labelKey: 'budCatTraining',
      hintKey: 'budCatTrainingHint',
      tone: 'violet',
      icon: 'book',
      planned: 90000,
      monthly: [4000, 12000, 0, 16000, 8000, 10000],
    },
    {
      id: 'software',
      labelKey: 'budCatSoftware',
      hintKey: 'budCatSoftwareHint',
      tone: 'cyan',
      icon: 'chip',
      planned: 150000,
      monthly: [20000, 20000, 21000, 21000, 23000, 23000],
    },
    {
      id: 'travel',
      labelKey: 'budCatTravel',
      hintKey: 'budCatTravelHint',
      tone: 'amber',
      icon: 'compass',
      planned: 80000,
      monthly: [6000, 9000, 4000, 12000, 7000, 5000],
    },
  ],
};
