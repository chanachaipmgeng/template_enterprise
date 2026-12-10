import type { DataManager } from '@syncfusion/ej2-data';
import type { FieldSettingsModel } from '@syncfusion/ej2-angular-dropdowns';

/** Local rows or a DataManager. Pair a DataManager with `query` for remote lists. */
export type SfListData = readonly object[] | readonly string[] | DataManager;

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

/** Options win when the key is present, including an explicit null. */
export function sfPick<T>(options: object, key: string, fallback: T): T {
  if (Object.prototype.hasOwnProperty.call(options, key)) {
    return (options as Record<string, unknown>)[key] as T;
  }
  return fallback;
}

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
  control: { setProperties?: (prop: object, muteOnChange?: boolean) => void } | undefined,
  extra: object,
): void {
  if (!control?.setProperties || Object.keys(extra).length === 0) return;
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
