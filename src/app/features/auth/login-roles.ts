import type { AccessRole } from '../../core/session';

/** The demo roles in tab order. The login card shows one at a time. */
export const LOGIN_ROLES: readonly AccessRole[] = ['admin', 'lead', 'member'];

/** Position of a role in `LOGIN_ROLES`. */
export function roleIndex(role: AccessRole): number {
  return LOGIN_ROLES.indexOf(role);
}

/** Moves to the next (+1) or previous (-1) role and wraps at both ends. */
export function stepRole(role: AccessRole, delta: 1 | -1): AccessRole {
  const total = LOGIN_ROLES.length;
  return LOGIN_ROLES[(roleIndex(role) + delta + total) % total];
}

/**
 * Maps a key pressed on a tab to the role that should become active.
 * Left/Right (and Up/Down) step with wrap, Home and End jump to the ends. Other keys return null.
 */
export function roleForKey(key: string, current: AccessRole): AccessRole | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return stepRole(current, 1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return stepRole(current, -1);
    case 'Home':
      return LOGIN_ROLES[0];
    case 'End':
      return LOGIN_ROLES[LOGIN_ROLES.length - 1];
    default:
      return null;
  }
}

/** Counter text such as `01 / 03`. */
export function roleCounter(role: AccessRole): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${pad(roleIndex(role) + 1)} / ${pad(LOGIN_ROLES.length)}`;
}
