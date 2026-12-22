import { LOGIN_ROLES, roleCounter, roleForKey, roleIndex, stepRole } from './login-roles';

describe('login roles', () => {
  it('keeps the demo roles in tab order', () => {
    expect(LOGIN_ROLES).toEqual(['admin', 'lead', 'member']);
    expect(roleIndex('lead')).toBe(1);
  });

  it('steps forward and wraps from the last role to the first', () => {
    expect(stepRole('admin', 1)).toBe('lead');
    expect(stepRole('member', 1)).toBe('admin');
  });

  it('steps back and wraps from the first role to the last', () => {
    expect(stepRole('lead', -1)).toBe('admin');
    expect(stepRole('admin', -1)).toBe('member');
  });

  it('maps arrow, home and end keys to a role', () => {
    expect(roleForKey('ArrowRight', 'admin')).toBe('lead');
    expect(roleForKey('ArrowDown', 'lead')).toBe('member');
    expect(roleForKey('ArrowLeft', 'admin')).toBe('member');
    expect(roleForKey('ArrowUp', 'lead')).toBe('admin');
    expect(roleForKey('Home', 'member')).toBe('admin');
    expect(roleForKey('End', 'admin')).toBe('member');
  });

  it('ignores other keys', () => {
    expect(roleForKey('Enter', 'admin')).toBeNull();
    expect(roleForKey('a', 'lead')).toBeNull();
  });

  it('formats the counter with two digits', () => {
    expect(roleCounter('admin')).toBe('01 / 03');
    expect(roleCounter('member')).toBe('03 / 03');
  });
});
