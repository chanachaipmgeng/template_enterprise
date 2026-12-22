/** Adds the id when it is missing and removes it when it is there. Keeps the order of the other ids. */
export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id];
}
