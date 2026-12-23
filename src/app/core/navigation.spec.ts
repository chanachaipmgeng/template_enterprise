import { navForRole } from './navigation';

describe('navForRole', () => {
  it('hides settings from members', () => {
    const items = navForRole('member').flatMap((section) => section.items);
    expect(items.some((item) => item.route === '/settings')).toBe(false);
  });

  it('shows settings to admin and lead', () => {
    expect(navForRole('admin').flatMap((section) => section.items).some((item) => item.route === '/settings')).toBe(true);
    expect(navForRole('lead').flatMap((section) => section.items).some((item) => item.route === '/settings')).toBe(true);
  });
});

describe('navForRole dashboard', () => {
  it('shows the desk and the budget dashboard to every signed-in role, right after home', () => {
    for (const role of ['admin', 'lead', 'member'] as const) {
      const routes = navForRole(role).flatMap((section) => section.items).map((item) => item.route);
      expect(routes.includes('/dashboard')).toBe(true);
      expect(routes.indexOf('/portal')).toBe(routes.indexOf('/home') + 1);
      expect(routes.indexOf('/dashboard')).toBe(routes.indexOf('/portal') + 1);
    }
  });

  it('hides it when nobody is signed in', () => {
    expect(navForRole(null).flatMap((section) => section.items).some((item) => item.route === '/dashboard')).toBe(false);
  });
});
