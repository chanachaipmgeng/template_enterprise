/**
 * Merge a Syncfusion model so `options` wins over first-class inputs.
 * Keys whose value is `undefined` stay on the base object.
 */
export function mergeSfOptions<T extends object>(
  base: T,
  options: Partial<T> | null | undefined,
): T {
  if (!options) return base;
  const merged = { ...base };
  for (const key of Object.keys(options) as (keyof T)[]) {
    if (options[key] !== undefined) merged[key] = options[key] as T[keyof T];
  }
  return merged;
}

/**
 * Copy option keys that the template does not bind, then ask Syncfusion to refresh.
 * Bound keys are skipped so the template remains the source for those properties.
 */
export function applyUnboundOptions(
  target: { dataBind?: () => void },
  options: object | null | undefined,
  bound: readonly string[],
): void {
  if (!options) return;
  const record = target as unknown as Record<string, unknown>;
  if (record['isDestroyed'] === true) return;
  const skip = new Set(bound);
  const extra = options as Record<string, unknown>;
  let dirty = false;
  for (const key of Object.keys(extra)) {
    const value = extra[key];
    if (value === undefined || skip.has(key) || !(key in record)) continue;
    if (typeof record[key] === 'function' || record[key] === value) continue;
    record[key] = value;
    dirty = true;
  }
  if (!dirty) return;
  try {
    target.dataBind?.();
  } catch {
    // The control can reject a bind that races its first render.
  }
}
