import type { FilterFieldDef, FilterOption, FilterValue, FilterValues } from '../../shared/ui/filter/filter-model';

export const RECORD_STATUS_ALL = 'ทั้งหมด';

export const RECORD_FILTER_IDS = {
  search: 'search',
  status: 'status',
} as const;

export interface RecordStatusOption {
  id: string;
  label: string;
  count?: number;
}

/** Status chips become radio options so the records page can draw them with `app-filter-fields`. */
export function recordsStatusOptions(rows: readonly RecordStatusOption[]): FilterOption[] {
  return rows.map((row) => ({ id: row.id, label: row.label, count: row.count }));
}

export function recordsFilterFields(searchLabel: string, statusLabel: string, statusOptions: readonly FilterOption[]): FilterFieldDef[] {
  return [
    { id: RECORD_FILTER_IDS.search, kind: 'search', label: searchLabel, placeholder: searchLabel },
    { id: RECORD_FILTER_IDS.status, kind: 'radio', label: statusLabel, options: statusOptions },
  ];
}

export function recordsFilterValues(search: string | undefined, status: string | undefined): FilterValues {
  return {
    [RECORD_FILTER_IDS.search]: search ?? '',
    [RECORD_FILTER_IDS.status]: status && status !== RECORD_STATUS_ALL ? status : RECORD_STATUS_ALL,
  };
}

export function recordsSearchOf(value: FilterValue | undefined): string {
  return typeof value === 'string' ? value : '';
}

export function recordsStatusOf(value: FilterValue | undefined): string {
  return typeof value === 'string' && value.trim() ? value : RECORD_STATUS_ALL;
}
