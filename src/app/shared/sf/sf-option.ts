/**
 * Options win over a first-class input when the key is present.
 * Event callbacks stay on wrapper outputs, so functions are not copied through.
 */
export function sfPick<T, K extends keyof T>(
  options: Partial<T> | null | undefined,
  key: K,
  fallback: T[K],
): T[K] {
  if (options != null && Object.prototype.hasOwnProperty.call(options, key) && options[key] !== undefined) {
    return options[key] as T[K];
  }
  return fallback;
}

/** Icon CSS such as `e-search` becomes a prepend/append template. Unsafe tokens are dropped. */
export function sfIconTemplate(
  icon: string | undefined,
  template?: unknown,
): string | ((...args: never[]) => unknown) | undefined {
  if (typeof template === 'function' || (typeof template === 'string' && template.length > 0)) {
    return template as string | ((...args: never[]) => unknown);
  }
  if (!icon) return undefined;
  const tokens = icon.split(/\s+/).filter((part) => /^[A-Za-z0-9_-]+$/.test(part));
  if (!tokens.length) return undefined;
  const css = tokens.includes('e-icons') ? tokens.join(' ') : `e-icons ${tokens.join(' ')}`;
  return `<span class="${css}"></span>`;
}

export function sfPassThrough(
  control: { setProperties(prop: object, muteOnChange?: boolean): void } | undefined,
  options: object | null | undefined,
  bound: readonly string[],
): void {
  if (!control || !options) return;
  const skip = new Set(bound);
  const extra: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || typeof value === 'function' || skip.has(key)) continue;
    extra[key] = value;
  }
  if (Object.keys(extra).length > 0) {
    control.setProperties(extra, true);
  }
}
