import {
  type CatalogBooleanToggle,
  type CatalogDemoLoader,
  type CatalogGroupId,
  type CatalogSelectToggle,
  type CatalogStatus,
  type CatalogToggle,
  type CatalogToggleChoice,
  type SfCatalogEntry,
} from '../../../shared/sf/catalog-demo/catalog-model';
import { placeholderDemo } from './loaders';

/** Builders the group files use to write a catalog item. */
export function planned(selector: string, pkg: string, extra?: string): string {
  const lines = ['// ยังไม่มี wrapper ใน shared/sf', `// package: ${pkg}`];
  if (extra) lines.push(`// ${extra}`);
  lines.push(`// <${selector}></${selector}>`);
  return lines.join('\n');
}

export function flag(
  id: string,
  feature: string,
  extra?: { option?: string; defaultOn?: boolean; onValue?: unknown; offValue?: unknown },
): CatalogBooleanToggle {
  return {
    kind: 'boolean',
    id,
    feature,
    option: extra?.option,
    defaultOn: extra?.defaultOn ?? false,
    onValue: extra?.onValue,
    offValue: extra?.offValue,
  };
}

export function choose(
  id: string,
  feature: string,
  choices: readonly CatalogToggleChoice[],
  defaultValue: string,
  option?: string,
): CatalogSelectToggle {
  return { kind: 'select', id, feature, choices, defaultValue, option };
}

interface CatalogEntryInit {
  id: string;
  group: CatalogGroupId;
  label: string;
  status: CatalogStatus;
  pkg: string;
  features: readonly string[];
  usage: string;
  preview?: boolean;
  pkgVerified?: boolean;
  pkgNote?: string;
  wrapper?: string;
  adHoc?: string;
  toggles?: readonly CatalogToggle[];
  demo?: CatalogDemoLoader;
}

export function define(init: CatalogEntryInit): SfCatalogEntry {
  return {
    id: init.id,
    group: init.group,
    label: init.label,
    preview: init.preview ?? false,
    status: init.status,
    pkg: init.pkg,
    pkgVerified: init.pkgVerified ?? true,
    pkgNote: init.pkgNote,
    wrapper: init.wrapper,
    adHoc: init.adHoc,
    features: init.features,
    toggles: init.toggles ?? [],
    usage: init.usage,
    demo: init.demo ?? placeholderDemo,
  };
}
