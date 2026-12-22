export const MINUTE_MS = 60_000;
export const HOUR_MS = 3_600_000;

/** ISO timestamp `amount` units before `now` (minutes by default). For sample data and seeds. */
export function isoAgo(amount: number, unitMs: number = MINUTE_MS, now: number = Date.now()): string {
  return new Date(now - amount * unitMs).toISOString();
}
