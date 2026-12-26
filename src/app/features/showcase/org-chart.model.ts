import type { Locale } from '../../core/i18n';
import {
  ORG_UNITS,
  orgSearchHaystack,
  orgTitle,
  type OrgAlignment,
  type OrgPerson,
  type OrgUnit,
} from './org-chart.data';

export interface OrgFilters {
  position: string;
  unitId: string;
}

export interface OrgSearchOutcome {
  /** People to draw. Unchanged when the search found nobody. */
  people: readonly OrgPerson[];
  matches: readonly OrgPerson[];
  empty: boolean;
}

/** Empty query matches nobody. Search looks at employee code, name, and title. */
export function searchPeople(people: readonly OrgPerson[], query: string, locale: Locale): OrgPerson[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  return people.filter((person) => orgSearchHaystack(person, locale).includes(text));
}

/** The unit and every unit under it. Unknown ids yield an empty set. */
export function descendantUnitIds(units: readonly OrgUnit[], unitId: string): Set<string> {
  const ids = new Set<string>();
  if (!units.some((unit) => unit.id === unitId)) return ids;
  ids.add(unitId);
  let grew = true;
  while (grew) {
    grew = false;
    for (const unit of units) {
      if (unit.parentId && ids.has(unit.parentId) && !ids.has(unit.id)) {
        ids.add(unit.id);
        grew = true;
      }
    }
  }
  return ids;
}

export function filterPeople(
  people: readonly OrgPerson[],
  filters: OrgFilters,
  locale: Locale,
  units: readonly OrgUnit[] = ORG_UNITS,
): OrgPerson[] {
  const unitsInScope = filters.unitId ? descendantUnitIds(units, filters.unitId) : null;
  return people.filter((person) => {
    if (
      filters.position &&
      person.role !== filters.position &&
      orgTitle(person, locale) !== filters.position
    ) {
      return false;
    }
    if (unitsInScope && !unitsInScope.has(person.unitId)) return false;
    return true;
  });
}

/** Keep managers of the kept people so the chart stays one tree. */
export function withAncestors(all: readonly OrgPerson[], keep: readonly OrgPerson[]): OrgPerson[] {
  const byId = new Map(all.map((person) => [person.id, person]));
  const ids = new Set<string>();
  for (const person of keep) {
    let current: OrgPerson | undefined = person;
    while (current && !ids.has(current.id)) {
      ids.add(current.id);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
  }
  return all.filter((person) => ids.has(person.id));
}

/** Filters shrink the chart. Ancestors stay so reporting lines still connect. */
export function visibleFromFilters(
  people: readonly OrgPerson[],
  filters: OrgFilters,
  locale: Locale,
  units: readonly OrgUnit[] = ORG_UNITS,
): OrgPerson[] {
  const matched = filterPeople(people, filters, locale, units);
  if (!filters.position && !filters.unitId) return [...people];
  return withAncestors(people, matched);
}

/**
 * Apply a search on top of the people currently on the chart.
 * A miss keeps `current` and reports empty. A hit shrinks to matches and their managers.
 */
export function applyOrgSearch(
  all: readonly OrgPerson[],
  current: readonly OrgPerson[],
  query: string,
  locale: Locale,
): OrgSearchOutcome {
  const text = query.trim();
  if (!text) return { people: current, matches: [], empty: false };
  const matches = searchPeople(current, text, locale);
  if (!matches.length) return { people: current, matches: [], empty: true };
  return { people: withAncestors(all, matches), matches, empty: false };
}

export function uniquePositions(people: readonly OrgPerson[], locale: Locale): string[] {
  return [...new Set(people.map((person) => orgTitle(person, locale)))].sort((a, b) => a.localeCompare(b, locale));
}

export interface OrgUnitNode {
  id: string;
  text: string;
  children?: OrgUnitNode[];
}

export function orgUnitTree(units: readonly OrgUnit[], locale: Locale, parentId: string | null = null): OrgUnitNode[] {
  return units
    .filter((unit) => unit.parentId === parentId)
    .map((unit) => {
      const children = orgUnitTree(units, locale, unit.id);
      return children.length
        ? { id: unit.id, text: locale === 'en' ? unit.label.en : unit.label.th, children }
        : { id: unit.id, text: locale === 'en' ? unit.label.en : unit.label.th };
    });
}

/** The diagram draws each expand/collapse icon as `<nodeId>_icon_content_rect`. */
export function iconNodeId(target: EventTarget | null): string | undefined {
  const id = (target as Element | null)?.id ?? '';
  return id.endsWith('_icon_content_rect') ? id.slice(0, -'_icon_content_rect'.length) : undefined;
}

export function sliderNumber(value: number | number[]): number | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function clampZoom(percent: number, min = 20, max = 200): number {
  return Math.min(max, Math.max(min, percent));
}

export interface OrgLayoutTree {
  orientation?: 'Horizontal' | 'Vertical';
  type?: 'Left' | 'Right' | 'Alternate' | 'Center';
  children?: string[];
  assistants?: string[];
  hasSubTree?: boolean;
  level?: number;
}

/** Assistants sit beside the manager; deeper branches follow the chosen alignment. */
export function applyOrgLayout(tree: OrgLayoutTree, people: readonly OrgPerson[], alignment: OrgAlignment): void {
  const kids = tree.children ?? [];
  const helpers = kids.filter((id) => people.find((person) => person.id === id)?.assistant);
  if (helpers.length) {
    tree.assistants = helpers;
    tree.children = kids.filter((id) => !helpers.includes(id));
  }
  if (tree.hasSubTree && (tree.level ?? 0) < 2) return;
  switch (alignment) {
    case 'vertical-left':
      tree.orientation = 'Vertical';
      tree.type = 'Left';
      break;
    case 'vertical-right':
      tree.orientation = 'Vertical';
      tree.type = 'Right';
      break;
    case 'alternate':
      tree.orientation = 'Vertical';
      tree.type = 'Alternate';
      break;
    default:
      break;
  }
}

export const ORG_ASSISTANT_NAMES = [
  'ธนภัทร ศิริพงษ์',
  'ชุติมา วัฒนากุล',
  'พีรพัฒน์ ไชยวงศ์',
  'อัจฉรา พุ่มพวง',
  'กฤษณะ ปาลวัฒน์',
] as const;

export function nextAssistant(boss: OrgPerson, count: number): OrgPerson {
  const name = ORG_ASSISTANT_NAMES[count % ORG_ASSISTANT_NAMES.length]!;
  return {
    id: `a${count + 1}`,
    code: `ES-A${count + 1}`,
    name,
    role: `ผู้ช่วย${boss.role.split(' ')[0]}`,
    titleEn: `Assistant to ${boss.titleEn.split(' ')[0]}`,
    dept: boss.dept,
    unitId: boss.unitId,
    parentId: boss.id,
    assistant: true,
  };
}
