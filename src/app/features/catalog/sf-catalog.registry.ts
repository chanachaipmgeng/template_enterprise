import {
  SF_CATALOG_GROUPS,
  type CatalogCounts,
  type CatalogGroupId,
  type CatalogGroupSummary,
  type SfCatalogEntry,
} from '../../shared/sf/catalog-demo/catalog-model';
import { placeholderDemo } from './registry/loaders';
import { SMART_COMPONENTS_ENTRIES } from './registry/smart-components';
import { GRIDS_ENTRIES } from './registry/grids';
import { INTERACTIVE_CHAT_ENTRIES } from './registry/interactive-chat';
import { FILE_VIEWERS_ENTRIES } from './registry/file-viewers';
import { LAYOUT_ENTRIES } from './registry/layout';
import { DATA_VISUALIZATION_ENTRIES } from './registry/data-visualization';
import { BUTTONS_ENTRIES } from './registry/buttons';
import { CALENDARS_ENTRIES } from './registry/calendars';
import { INPUTS_ENTRIES } from './registry/inputs';
import { FORMS_ENTRIES } from './registry/forms';
import { DROPDOWNS_ENTRIES } from './registry/dropdowns';
import { NAVIGATION_ENTRIES } from './registry/navigation';
import { NOTIFICATIONS_ENTRIES } from './registry/notifications';

export * from '../../shared/sf/catalog-demo/catalog-model';

/**
 * Source of truth for the Syncfusion "All Components" menu.
 * The /catalog route, grouped menu, and demo shell read only this list.
 * Item order inside each group matches the Syncfusion menu.
 */
export const SF_CATALOG: readonly SfCatalogEntry[] = [
  ...SMART_COMPONENTS_ENTRIES,
  ...GRIDS_ENTRIES,
  ...INTERACTIVE_CHAT_ENTRIES,
  ...FILE_VIEWERS_ENTRIES,
  ...LAYOUT_ENTRIES,
  ...DATA_VISUALIZATION_ENTRIES,
  ...BUTTONS_ENTRIES,
  ...CALENDARS_ENTRIES,
  ...INPUTS_ENTRIES,
  ...FORMS_ENTRIES,
  ...DROPDOWNS_ENTRIES,
  ...NAVIGATION_ENTRIES,
  ...NOTIFICATIONS_ENTRIES,
];

/** Items that stay missing on Syncfusion 32.2.x. Do not install a newer major to close them. */
const DOCUMENTED_GAPS = new Set(['sankey', 'form-builder', 'form-renderer']);

function assertCatalog(entries: readonly SfCatalogEntry[]): void {
  if (entries.length !== 100) {
    throw new Error(`Syncfusion catalog expected 100 items, found ${entries.length}`);
  }
  const ids = new Set<string>();
  const groupOrder = SF_CATALOG_GROUPS.map((group) => group.id);
  let wrapped = 0;
  let partial = 0;
  let missing = 0;
  let preview = 0;
  let lastGroupIndex = -1;
  let lastGroup: CatalogGroupId | null = null;

  for (const entry of entries) {
    if (ids.has(entry.id)) throw new Error(`Duplicate catalog id: ${entry.id}`);
    ids.add(entry.id);
    const groupIndex = groupOrder.indexOf(entry.group);
    if (groupIndex < 0) throw new Error(`Unknown group for ${entry.id}`);
    if (entry.group !== lastGroup) {
      if (groupIndex < lastGroupIndex) throw new Error(`Group ${entry.group} is out of menu order`);
      lastGroup = entry.group;
      lastGroupIndex = groupIndex;
    }
    if (!entry.features.length) throw new Error(`Missing features for ${entry.id}`);
    if (!entry.pkg.startsWith('@syncfusion/')) throw new Error(`Package for ${entry.id} is not a Syncfusion package`);
    if (!entry.usage.trim()) throw new Error(`Missing usage snippet for ${entry.id}`);
    if (!entry.demo) throw new Error(`Missing demo loader for ${entry.id}`);
    if (entry.status === 'wrapped') {
      wrapped += 1;
      if (!entry.wrapper?.startsWith('src/app/shared/sf/')) {
        throw new Error(`Wrapped item ${entry.id} needs a shared/sf wrapper path`);
      }
      if (entry.demo === placeholderDemo) {
        throw new Error(`Wrapped item ${entry.id} still uses the placeholder demo`);
      }
    } else if (entry.wrapper) {
      throw new Error(`${entry.id} claims a wrapper but is ${entry.status}`);
    }
    if (entry.status === 'partial') {
      partial += 1;
      if (!entry.adHoc) throw new Error(`Partial item ${entry.id} has no ad hoc path`);
    }
    if (entry.status === 'missing') {
      missing += 1;
      if (!DOCUMENTED_GAPS.has(entry.id)) {
        throw new Error(`${entry.id} is missing without a documented 32.2.x gap`);
      }
      if (!entry.pkgNote) throw new Error(`Documented gap ${entry.id} needs a package note`);
    }
    if (entry.preview) preview += 1;
    for (const toggle of entry.toggles) {
      if (!entry.features.includes(toggle.feature)) {
        throw new Error(`Toggle "${toggle.feature}" on ${entry.id} is not listed in features`);
      }
    }
  }

  for (const group of SF_CATALOG_GROUPS) {
    if (!entries.some((entry) => entry.group === group.id)) {
      throw new Error(`Group ${group.id} has no items`);
    }
  }
  for (const id of DOCUMENTED_GAPS) {
    if (!ids.has(id)) throw new Error(`Documented gap ${id} is not in the catalog`);
  }
  if (wrapped !== 97 || partial !== 0 || missing !== 3 || preview !== 3) {
    throw new Error(`Catalog status drift: wrapped ${wrapped}, partial ${partial}, missing ${missing}, preview ${preview}`);
  }
}

assertCatalog(SF_CATALOG);

const SF_CATALOG_BY_ID = new Map(SF_CATALOG.map((entry) => [entry.id, entry]));

export function catalogEntryById(id: string): SfCatalogEntry | undefined {
  return SF_CATALOG_BY_ID.get(id);
}

export function catalogGroupLabel(id: CatalogGroupId): string {
  return SF_CATALOG_GROUPS.find((group) => group.id === id)?.label ?? id;
}

export function catalogCounts(): CatalogCounts {
  return {
    total: SF_CATALOG.length,
    wrapped: SF_CATALOG.filter((entry) => entry.status === 'wrapped').length,
    partial: SF_CATALOG.filter((entry) => entry.status === 'partial').length,
    missing: SF_CATALOG.filter((entry) => entry.status === 'missing').length,
    preview: SF_CATALOG.filter((entry) => entry.preview).length,
    groups: SF_CATALOG_GROUPS.length,
  };
}

export function catalogGroupSummaries(): CatalogGroupSummary[] {
  return SF_CATALOG_GROUPS.map((group) => {
    const items = SF_CATALOG.filter((entry) => entry.group === group.id);
    return {
      id: group.id,
      label: group.label,
      total: items.length,
      wrapped: items.filter((entry) => entry.status === 'wrapped').length,
      partial: items.filter((entry) => entry.status === 'partial').length,
      missing: items.filter((entry) => entry.status === 'missing').length,
      preview: items.filter((entry) => entry.preview).length,
      firstId: items[0]?.id ?? '',
    };
  });
}
