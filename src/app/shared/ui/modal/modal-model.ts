/** Pure helpers for the modal blocks. Components keep the state, these keep the rules. */

export type SelectionState = 'none' | 'some' | 'all';

/** State of a select-all box: `some` shows the indeterminate dash. */
export function selectionState(total: number, selected: number): SelectionState {
  if (total <= 0 || selected <= 0) return 'none';
  return selected >= total ? 'all' : 'some';
}

/** Select-all click: everything when it is not all selected yet, nothing when it is. */
export function toggleAllIds(allIds: readonly string[], selected: readonly string[]): string[] {
  const chosen = new Set(selected);
  return allIds.every((id) => chosen.has(id)) && allIds.length > 0 ? [] : [...allIds];
}

/** Next index of a list that moves with the arrow keys. Wraps around, and Home/End jump to the ends. */
export function nextFocusIndex(current: number, count: number, key: string): number {
  if (count <= 0) return -1;
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (current + 1 + count) % count;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return current;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** The message when the value is blank, otherwise an empty string. */
export function requiredError(value: string | null | undefined, message: string): string {
  return (value ?? '').trim() ? '' : message;
}

/** The message when a non-blank value is not an email. A blank value is left to `requiredError`. */
export function emailError(value: string, message: string): string {
  const text = value.trim();
  return text && !isEmail(text) ? message : '';
}

/** Characters of visible text in rich-text HTML. Tags and blank entities do not count toward a limit. */
export function rteTextLength(html: string): number {
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim();
  return Array.from(text).length;
}

/** First key of `order` whose error is not blank, or `null` when every field is fine. */
export function firstInvalid(errors: Readonly<Record<string, string>>, order: readonly string[]): string | null {
  for (const key of order) {
    if (errors[key]) return key;
  }
  return null;
}

/** True when any error in the record is not blank. */
export function hasErrors(errors: Readonly<Record<string, string>>): boolean {
  return Object.values(errors).some(Boolean);
}

export type MemberRole = 'viewer' | 'editor' | 'admin';
export type MemberStatus = 'active' | 'invited' | 'paused';

export interface ModalMember {
  id: string;
  name: string;
  email: string;
  status: MemberStatus;
  role: MemberRole;
}

export interface ModalTransaction {
  id: string;
  customer: string;
  email: string;
  invoice: string;
  description: string;
  amount: number;
}

/** Keeps the people whose name or email contains the query. An empty query keeps everyone. */
export function filterMembers(members: readonly ModalMember[], query: string): ModalMember[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...members];
  return members.filter((member) => member.name.toLowerCase().includes(needle) || member.email.toLowerCase().includes(needle));
}

/** Changes the role of one member without touching the input array. */
export function setMemberRole(members: readonly ModalMember[], id: string, role: MemberRole): ModalMember[] {
  return members.map((member) => (member.id === id ? { ...member, role } : member));
}

/** Sum of the amounts, rounded to cents so repeated additions do not drift. */
export function sumAmounts(rows: readonly { amount: number }[]): number {
  return Math.round(rows.reduce((total, row) => total + row.amount, 0) * 100) / 100;
}

/** `฿1,279.00`, the format `appCountUp` expects. */
export function formatBaht(value: number): string {
  return `฿${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
