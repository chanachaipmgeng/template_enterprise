import {
  emailError,
  filterMembers,
  firstInvalid,
  formatBaht,
  hasErrors,
  isEmail,
  nextFocusIndex,
  requiredError,
  rteTextLength,
  selectionState,
  setMemberRole,
  sumAmounts,
  toggleAllIds,
  type ModalMember,
} from './modal-model';

const MEMBERS: ModalMember[] = [
  { id: 'a', name: 'สมชาย ใจดี', email: 'somchai@demo.local', status: 'active', role: 'editor' },
  { id: 'b', name: 'Nina Park', email: 'nina@demo.local', status: 'invited', role: 'viewer' },
];

describe('modal model', () => {
  it('reports the select-all state', () => {
    expect(selectionState(0, 0)).toBe('none');
    expect(selectionState(4, 0)).toBe('none');
    expect(selectionState(4, 2)).toBe('some');
    expect(selectionState(4, 4)).toBe('all');
  });

  it('toggles every id on and off', () => {
    expect(toggleAllIds(['a', 'b'], [])).toEqual(['a', 'b']);
    expect(toggleAllIds(['a', 'b'], ['a'])).toEqual(['a', 'b']);
    expect(toggleAllIds(['a', 'b'], ['a', 'b'])).toEqual([]);
    expect(toggleAllIds([], [])).toEqual([]);
  });

  it('moves focus with the arrow keys and wraps', () => {
    expect(nextFocusIndex(0, 3, 'ArrowDown')).toBe(1);
    expect(nextFocusIndex(2, 3, 'ArrowDown')).toBe(0);
    expect(nextFocusIndex(0, 3, 'ArrowUp')).toBe(2);
    expect(nextFocusIndex(1, 3, 'Home')).toBe(0);
    expect(nextFocusIndex(1, 3, 'End')).toBe(2);
    expect(nextFocusIndex(1, 3, 'a')).toBe(1);
    expect(nextFocusIndex(0, 0, 'ArrowDown')).toBe(-1);
  });

  it('validates required text and email', () => {
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('a@b')).toBe(false);
    expect(requiredError('  ', 'x')).toBe('x');
    expect(requiredError('ok', 'x')).toBe('');
    expect(emailError('', 'bad')).toBe('');
    expect(emailError('nope', 'bad')).toBe('bad');
    expect(emailError(' a@b.co ', 'bad')).toBe('');
  });

  it('counts visible characters of rich text', () => {
    expect(rteTextLength('')).toBe(0);
    expect(rteTextLength('<p>สวัสดี</p>')).toBe(6);
    expect(rteTextLength('<p>a&nbsp;b</p><p><br></p>')).toBe(3);
    expect(rteTextLength('<p>1 &lt; 2</p>')).toBe(5);
  });

  it('finds the first invalid field in order', () => {
    expect(firstInvalid({ a: '', b: 'x', c: 'y' }, ['c', 'b', 'a'])).toBe('c');
    expect(firstInvalid({ a: '' }, ['a'])).toBeNull();
    expect(hasErrors({ a: '', b: '' })).toBe(false);
    expect(hasErrors({ a: '', b: 'x' })).toBe(true);
  });

  it('filters members by name or email', () => {
    expect(filterMembers(MEMBERS, '')).toHaveLength(2);
    expect(filterMembers(MEMBERS, 'NINA')).toEqual([MEMBERS[1]]);
    expect(filterMembers(MEMBERS, 'somchai@')).toEqual([MEMBERS[0]]);
    expect(filterMembers(MEMBERS, 'zzz')).toEqual([]);
  });

  it('changes one role without mutating the input', () => {
    const next = setMemberRole(MEMBERS, 'b', 'admin');
    expect(next[1]?.role).toBe('admin');
    expect(MEMBERS[1]?.role).toBe('viewer');
  });

  it('sums and formats amounts', () => {
    expect(sumAmounts([{ amount: 0.1 }, { amount: 0.2 }])).toBe(0.3);
    expect(formatBaht(1279)).toBe('฿1,279.00');
  });
});
