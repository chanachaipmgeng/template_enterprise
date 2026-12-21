/** Pure helpers for filter panels. No Angular here so they are easy to test. */

export type FilterKind = 'select' | 'tags' | 'checks' | 'radio' | 'switch' | 'range' | 'date' | 'search';

export interface FilterOption {
  id: string;
  label: string;
  /** Small number shown next to the option, for example how many rows match. */
  count?: number;
}

export interface FilterFieldDef {
  id: string;
  kind: FilterKind;
  label: string;
  options?: readonly FilterOption[];
  placeholder?: string;
  /** Text next to a switch. The label above stays as the group name. */
  description?: string;
  /** Range: lowest, highest and step. `dual` gives two handles and a [from, to] value. */
  min?: number;
  max?: number;
  step?: number;
  dual?: boolean;
  /** Range: text after the number, for example "+ ดาว". */
  unit?: string;
  /** Hide the label above the control (it stays for screen readers). */
  hideLabel?: boolean;
}

export type FilterValue = string | boolean | number | readonly string[] | readonly [number, number];
export type FilterValues = Record<string, FilterValue>;

/** A titled set of fields. Used for group headings, accordion sections and tabs. */
export interface FilterSection {
  id: string;
  label: string;
  fields: readonly FilterFieldDef[];
  /** Accordion: open at first. */
  open?: boolean;
}

export interface FilterCondition {
  id: string;
  field: string;
  op: string;
  value: string;
}

/** `Array.isArray` does not narrow readonly arrays, so this guard does it. */
export function isList(value: FilterValue | undefined): value is readonly string[] | readonly [number, number] {
  return Array.isArray(value);
}

export const rangeMin = (def: FilterFieldDef): number => def.min ?? 0;
export const rangeMax = (def: FilterFieldDef): number => def.max ?? 100;

/** The "nothing chosen" value for a field. */
export function emptyValue(def: FilterFieldDef): FilterValue {
  switch (def.kind) {
    case 'tags':
    case 'checks':
      return [];
    case 'switch':
      return false;
    case 'range':
      return def.dual ? [rangeMin(def), rangeMax(def)] : rangeMin(def);
    default:
      return '';
  }
}

export function emptyValues(fields: readonly FilterFieldDef[]): FilterValues {
  const values: FilterValues = {};
  for (const def of fields) values[def.id] = emptyValue(def);
  return values;
}

/** True when the field has a value other than its empty one. */
export function isActive(def: FilterFieldDef, value: FilterValue | undefined): boolean {
  if (value === undefined) return false;
  if (isList(value)) {
    if (def.kind === 'range') return value[0] !== rangeMin(def) || value[1] !== rangeMax(def);
    return value.length > 0;
  }
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== rangeMin(def);
  return value.trim() !== '';
}

export function activeCount(fields: readonly FilterFieldDef[], values: FilterValues): number {
  return fields.filter((def) => isActive(def, values[def.id])).length;
}

export function toggleId(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id];
}

export function setValue(values: FilterValues, id: string, value: FilterValue): FilterValues {
  return { ...values, [id]: value };
}

/** Case-insensitive "contains" on the option label. An empty query keeps everything. */
export function matchOptions(options: readonly FilterOption[], query: string): FilterOption[] {
  const needle = query.trim().toLowerCase();
  return needle ? options.filter((option) => option.label.toLowerCase().includes(needle)) : [...options];
}

/** Move one handle of a two-handle range. The handles never cross. */
export function moveRange(value: readonly [number, number], which: 'from' | 'to', next: number): [number, number] {
  return which === 'from' ? [Math.min(next, value[1]), value[1]] : [value[0], Math.max(next, value[0])];
}

/** Share of the track (0 to 100) a number sits at. */
export function percentOf(def: FilterFieldDef, value: number): number {
  const lo = rangeMin(def);
  const span = rangeMax(def) - lo;
  return span <= 0 ? 0 : Math.min(100, Math.max(0, ((value - lo) / span) * 100));
}

function labelOf(def: FilterFieldDef, id: string): string {
  return def.options?.find((option) => option.id === id)?.label ?? id;
}

/** Readable text of one field's value, or '' when it is empty. */
export function describeValue(def: FilterFieldDef, value: FilterValue | undefined): string {
  if (value === undefined || !isActive(def, value)) return '';
  if (isList(value)) {
    if (def.kind === 'range') return `${value[0]}–${value[1]}${def.unit ?? ''}`;
    return (value as readonly string[]).map((id) => labelOf(def, id)).join(', ');
  }
  if (typeof value === 'boolean') return def.description ?? def.label;
  if (typeof value === 'number') return `${value}${def.unit ?? ''}`;
  return def.kind === 'select' || def.kind === 'radio' ? labelOf(def, value) : value;
}

/** "Label: value" lines for every field that is set. */
export function summarize(fields: readonly FilterFieldDef[], values: FilterValues): string[] {
  return fields
    .map((def) => ({ def, text: describeValue(def, values[def.id]) }))
    .filter((entry) => entry.text)
    .map(({ def, text }) => (def.kind === 'switch' ? def.label : `${def.label}: ${text}`));
}

export function flattenFields(sections: readonly FilterSection[]): FilterFieldDef[] {
  return sections.flatMap((section) => section.fields);
}

let conditionSeq = 0;

export function newCondition(field = '', op = '', value = ''): FilterCondition {
  return { id: `cond-${++conditionSeq}`, field, op, value };
}

export function addCondition(list: readonly FilterCondition[], condition: FilterCondition): FilterCondition[] {
  return [...list, condition];
}

export function removeCondition(list: readonly FilterCondition[], id: string): FilterCondition[] {
  return list.filter((entry) => entry.id !== id);
}

export function updateCondition(
  list: readonly FilterCondition[],
  id: string,
  patch: Partial<Omit<FilterCondition, 'id'>>,
): FilterCondition[] {
  return list.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry));
}

/** A condition counts only when it has a field, an operator and a value. */
export function validConditions(list: readonly FilterCondition[]): FilterCondition[] {
  return list.filter((entry) => entry.field && entry.op && entry.value.trim() !== '');
}
