import { startOfDay } from '../../shared/ui/date-model';

export type GreetingSlot = 'morning' | 'afternoon' | 'evening';

export const PORTAL_TABS = ['home', 'overview', 'leave', 'docs'] as const;
export type PortalTab = (typeof PORTAL_TABS)[number];

/** Greeting slot for an hour of the day (0–23). Unknown hours fall back to the morning. */
export function greetingSlot(hour: number): GreetingSlot {
  if (!Number.isFinite(hour)) return 'morning';
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export function isPortalTab(value: string): value is PortalTab {
  return (PORTAL_TABS as readonly string[]).includes(value);
}

/** A local day counted from `base`, so sample leave and tasks stay near today. */
export function dayOffset(base: Date, days: number): Date {
  const day = startOfDay(base);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + days);
}

/** Clock time as `HH:mm` from a Date. */
export function clockLabel(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
