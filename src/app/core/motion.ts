/**
 * Whether the page should skip animation. The appearance setting (`data-motion` on the root) wins:
 * `reduce` is always reduced and `full` never is. Otherwise the system `prefers-reduced-motion` decides.
 */
export function isMotionReduced(): boolean {
  if (typeof document !== 'undefined') {
    const pref = document.documentElement.dataset['motion'];
    if (pref === 'reduce') return true;
    if (pref === 'full') return false;
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}