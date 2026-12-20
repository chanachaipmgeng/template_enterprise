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
