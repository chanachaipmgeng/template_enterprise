import { effect, type Signal } from '@angular/core';
import type { FieldSettingsModel } from '@syncfusion/ej2-angular-dropdowns';
import type { DataManager } from '@syncfusion/ej2-data';

/** Local rows or a DataManager. Pair a DataManager with `query` for remote lists. */
export type SfListData = readonly object[] | readonly string[] | DataManager;

/** Syncfusion component that can take a property bag after it is created. */
export interface SfOptionHost {
  setProperties(props: object, muteOnChange?: boolean): void;
}

/** `options` wins when the key is present and not `undefined`. Explicit null is kept. */
export function sfPick<T>(source: object, key: string, fallback: T): T {
  if (!Object.prototype.hasOwnProperty.call(source, key)) return fallback;
  const value = (source as Record<string, unknown>)[key];
  return (value === undefined ? fallback : value) as T;
}

export function sfHas(source: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(source, key) && (source as Record<string, unknown>)[key] !== undefined;
}

/** Property bag for Syncfusion keys that are not already bound in the template. Functions are skipped so Angular event emitters stay intact. */
export function sfRest<T extends object>(options: Partial<T>, bound: readonly string[]): Partial<T> {
  const skip = new Set<string>(bound);
  const rest: Partial<T> = {};
  const record = options as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (skip.has(key)) continue;
    const value = record[key];
    if (value === undefined || typeof value === 'function') continue;
    (rest as Record<string, unknown>)[key] = value;
  }
  return rest;
}

/** Call from a constructor. Applies leftover `options` keys onto the Syncfusion component. */
export function watchSfOptions<T extends object>(
  host: Signal<SfOptionHost | undefined>,
  options: Signal<Partial<T>>,
  bound: readonly string[],
): void {
  effect(() => {
    const component = host();
    if (!component) return;
    const rest = sfRest(options(), bound);
    if (Object.keys(rest).length === 0) return;
    component.setProperties(rest, true);
  });
}

const SF_MODEL_EVENTS = new Set([
  'actionBegin',
  'actionComplete',
  'actionFailure',
  'beforeDrop',
  'beforeItemRender',
  'beforeOpen',
  'beforeSelectAll',
  'blur',
  'change',
  'chipSelection',
  'close',
  'closed',
  'created',
  'customValueSelection',
  'customValueSpecifier',
  'dataBound',
  'destroyed',
  'drag',
  'dragStart',
  'drop',
  'filtering',
  'focus',
  'keyPress',
  'open',
  'opened',
  'removed',
  'removing',
  'resizeStart',
  'resizeStop',
  'resizing',
  'select',
  'selectedAll',
  'tagging',
]);

/**
 * Model keys that the template does not bind. Event callbacks are dropped;
 * wrappers expose those as outputs.
 */
export function sfModelExtra(options: object, bound: readonly string[]): Record<string, unknown> {
  const skip = new Set<string>(bound);
  const extra: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || skip.has(key) || SF_MODEL_EVENTS.has(key)) continue;
    extra[key] = value;
  }
  return extra;
}

export function applySfModel(
  control: { element?: unknown; setProperties?: (prop: object, muteOnChange?: boolean) => void } | undefined,
  extra: object,
): void {
  if (!control?.element || !control.setProperties || Object.keys(extra).length === 0) return;
  control.setProperties(extra);
}

export function sfStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

/** `options.fields` replaces the map. Otherwise groupBy and disabledField fold into it. */
export function sfFields(
  base: FieldSettingsModel,
  options: { fields?: FieldSettingsModel; groupBy?: string; disabledField?: string },
  groupBy?: string,
  disabledField?: string,
): FieldSettingsModel {
  if (options.fields) return options.fields;
  const group = options.groupBy ?? groupBy;
  const disabled = options.disabledField ?? disabledField;
  if (!group && !disabled) return base;
  return {
    ...base,
    ...(group ? { groupBy: group } : {}),
    ...(disabled ? { disabled } : {}),
  };
}
