/** Planned launch shown on the page. Replace with the real date when a feature has one. */
export const COMING_SOON_LAUNCH = Date.parse('2027-03-01T00:00:00+07:00');

export type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };

/** Time left until `target`, never negative. */
export function countdownParts(target: number, now: number): CountdownParts {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
