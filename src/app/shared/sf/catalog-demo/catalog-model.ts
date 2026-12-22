import { type Type } from '@angular/core';

/**
 * Shapes shared by the catalog registry (features/catalog) and the demos that live beside each
 * wrapper (shared/sf). They sit here so `shared` never has to import from `features`.
 */

export const SF_CATALOG_GROUPS = [
  { id: 'smart-components', label: 'คอมโพเนนต์อัจฉริยะ' },
  { id: 'grids', label: 'ตาราง' },
  { id: 'interactive-chat', label: 'แชทโต้ตอบ' },
  { id: 'file-viewers', label: 'ดูและแก้ไขไฟล์' },
  { id: 'layout', label: 'เลย์เอาต์' },
  { id: 'data-visualization', label: 'แสดงผลข้อมูล' },
  { id: 'buttons', label: 'ปุ่ม' },
  { id: 'calendars', label: 'ปฏิทิน' },
  { id: 'inputs', label: 'ช่องกรอก' },
  { id: 'forms', label: 'ฟอร์ม' },
  { id: 'dropdowns', label: 'รายการเลือก' },
  { id: 'navigation', label: 'นำทาง' },
  { id: 'notifications', label: 'การแจ้งเตือน' },
] as const;

export type CatalogGroupId = (typeof SF_CATALOG_GROUPS)[number]['id'];
export type CatalogStatus = 'wrapped' | 'partial' | 'missing';
export type CatalogStatusFilter = 'all' | CatalogStatus;

export interface CatalogToggleChoice {
  label: string;
  value: string;
}

interface CatalogToggleBase {
  id: string;
  /** Must also appear in the entry's `features` list. */
  feature: string;
  /**
   * When set, the demo shell writes this key on the object bound to the
   * wrapper's `options` input. Omit it when the demo binds a first-class input.
   */
  option?: string;
}

export interface CatalogBooleanToggle extends CatalogToggleBase {
  kind: 'boolean';
  defaultOn?: boolean;
  onValue?: unknown;
  offValue?: unknown;
}

export interface CatalogSelectToggle extends CatalogToggleBase {
  kind: 'select';
  choices: readonly CatalogToggleChoice[];
  defaultValue: string;
}

export type CatalogToggle = CatalogBooleanToggle | CatalogSelectToggle;
export type CatalogDemoLoader = () => Promise<Type<unknown>>;

export interface SfCatalogEntry {
  id: string;
  group: CatalogGroupId;
  label: string;
  preview: boolean;
  status: CatalogStatus;
  /** npm package name. Unverified preview packages stay flagged with `pkgVerified`. */
  pkg: string;
  pkgVerified: boolean;
  pkgNote?: string;
  /** Repo path of the thin wrapper, present only when `status` is `wrapped`. */
  wrapper?: string;
  /** Where Syncfusion is used today when there is no reusable wrapper. */
  adHoc?: string;
  features: readonly string[];
  toggles: readonly CatalogToggle[];
  usage: string;
  demo: CatalogDemoLoader;
}

export interface CatalogGroupSummary {
  id: CatalogGroupId;
  label: string;
  total: number;
  wrapped: number;
  partial: number;
  missing: number;
  preview: number;
  firstId: string;
}

export interface CatalogCounts {
  total: number;
  wrapped: number;
  partial: number;
  missing: number;
  preview: number;
  groups: number;
}
