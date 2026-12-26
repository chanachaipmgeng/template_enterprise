import { changeOf, type StatChange } from '../../shared/ui/stat/stat-model';

/** Count as shown on a statistic card. */
export function homeCountText(value: number): string {
  return String(value);
}

/**
 * Change against last week. `delta` is the signed step the home page already showed
 * (`+3`, `+6`, `-1`, or `0` when the figure is steady).
 */
export function homeChange(current: number, delta: number): StatChange {
  return changeOf(current, current - delta);
}
