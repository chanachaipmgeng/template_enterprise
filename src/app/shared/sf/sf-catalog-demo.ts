/**
 * Structural view of CatalogDemoContext.
 * Demos live next to wrappers, so this file does not import the catalog feature.
 */
export interface SfCatalogToggleSource {
  entry(): { toggles: readonly { id: string }[] } | null;
  on(id: string): boolean;
  pick(id: string): string | number | boolean;
  options(): Record<string, unknown>;
}

export function catalogHasToggle(ctx: SfCatalogToggleSource | null, id: string): boolean {
  return Boolean(ctx?.entry()?.toggles.some((toggle) => toggle.id === id));
}

/** Boolean toggle. Uses `fallback` until the registry declares `id`. */
export function catalogOn(
  ctx: SfCatalogToggleSource | null,
  id: string,
  fallback: boolean,
): boolean {
  if (!catalogHasToggle(ctx, id)) return fallback;
  return Boolean(ctx?.on(id));
}

/** Select toggle. Uses `fallback` until the registry declares `id`. */
export function catalogPick(
  ctx: SfCatalogToggleSource | null,
  id: string,
  fallback: string,
): string {
  if (!catalogHasToggle(ctx, id)) return fallback;
  const value = ctx?.pick(id);
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

/** Select toggle limited to `allowed`. Unknown values use `fallback`. */
export function catalogOneOf<T extends string>(
  ctx: SfCatalogToggleSource | null,
  id: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const value = catalogPick(ctx, id, fallback);
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** Numeric select. Uses `fallback` until the registry declares `id`. */
export function catalogNumber(
  ctx: SfCatalogToggleSource | null,
  id: string,
  fallback: number,
): number {
  if (!catalogHasToggle(ctx, id)) return fallback;
  const value = ctx?.pick(id);
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Value written by a toggle that sets `option`.
 * Uses `fallback` when that key is not on the options object yet.
 */
export function catalogOption<T>(ctx: SfCatalogToggleSource | null, key: string, fallback: T): T {
  const options = ctx?.options();
  if (!options || !Object.prototype.hasOwnProperty.call(options, key)) return fallback;
  return options[key] as T;
}
