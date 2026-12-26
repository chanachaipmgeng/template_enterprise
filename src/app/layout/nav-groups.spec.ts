import { SF_CATALOG, SF_CATALOG_GROUPS } from '../features/catalog/sf-catalog.registry';
import { SHOWCASE_GROUPS } from '../features/showcase/demos';
import { activeNavIds, navGroupsForRole } from './nav-groups';

describe('navGroupsForRole', () => {
  it('hides the settings group from members', () => {
    expect(navGroupsForRole('member').some((group) => group.id === 'settings')).toBe(false);
  });

  it('shows settings to admin and lead, pinned last', () => {
    for (const role of ['admin', 'lead'] as const) {
      const groups = navGroupsForRole(role);
      expect(groups[groups.length - 1].id).toBe('settings');
      expect(groups[groups.length - 1].pinned).toBe(true);
    }
  });

  it('lists every catalog group and every showcase group', () => {
    const groups = navGroupsForRole('admin');
    expect(groups.find((group) => group.id === 'catalog')?.items.length).toBe(SF_CATALOG_GROUPS.length + 1);
    expect(groups.find((group) => group.id === 'showcase')?.items.length).toBe(SHOWCASE_GROUPS.length + 1);
  });

  it('omits the catalog group when the flag is off and keeps showcase', () => {
    const hidden = navGroupsForRole('admin', false);
    expect(hidden.some((group) => group.id === 'catalog')).toBe(false);
    expect(hidden.some((group) => group.id === 'showcase')).toBe(true);
    expect(navGroupsForRole('admin', true).some((group) => group.id === 'catalog')).toBe(true);
  });

  it('lists the budget dashboard in the workspace group for every role', () => {
    for (const role of ['admin', 'lead', 'member'] as const) {
      const workspace = navGroupsForRole(role).find((group) => group.id === 'workspace');
      expect(workspace?.items.some((item) => item.id === 'hub-portal' && item.route === '/portal')).toBe(true);
      expect(workspace?.items.some((item) => item.id === 'hub-dashboard' && item.route === '/dashboard')).toBe(true);
    }
  });

  it('keeps leaf ids unique', () => {
    const ids = navGroupsForRole('admin').flatMap((group) => group.items.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('activeNavIds', () => {
  const groups = navGroupsForRole('admin');

  it('maps plain routes', () => {
    expect(activeNavIds('/home', groups)).toEqual({ groupId: 'workspace', itemId: 'hub-home' });
    expect(activeNavIds('/records?page=2', groups)).toEqual({ groupId: 'workspace', itemId: 'hub-records' });
    expect(activeNavIds('/portal', groups)).toEqual({ groupId: 'workspace', itemId: 'hub-portal' });
    expect(activeNavIds('/dashboard?cats=people,travel', groups)).toEqual({ groupId: 'workspace', itemId: 'hub-dashboard' });
    expect(activeNavIds('/settings', groups)).toEqual({ groupId: 'settings', itemId: 'hub-settings' });
  });

  it('maps showcase demos to their group', () => {
    expect(activeNavIds('/showcase/headers', groups)).toEqual({ groupId: 'showcase', itemId: 'showcase:blocks' });
    expect(activeNavIds('/showcase/team', groups)).toEqual({ groupId: 'showcase', itemId: 'showcase:recipes' });
    expect(activeNavIds('/showcase/forms', groups)).toEqual({ groupId: 'showcase', itemId: 'showcase:kits' });
    expect(activeNavIds('/showcase?group=ai', groups).itemId).toBe('showcase:ai');
    expect(activeNavIds('/showcase?group=recipes', groups).itemId).toBe('showcase:recipes');
    expect(activeNavIds('/showcase', groups).itemId).toBe('showcase:all');
  });

  it('maps catalog entries to their group', () => {
    const entry = SF_CATALOG[0];
    expect(activeNavIds(`/catalog/${entry.id}`, groups)).toEqual({
      groupId: 'catalog',
      itemId: `catalog:${entry.group}`,
    });
  });

  it('maps the catalog list and the group filter', () => {
    expect(activeNavIds('/catalog', groups)).toEqual({ groupId: 'catalog', itemId: 'catalog:all' });
    const group = SF_CATALOG_GROUPS[1].id;
    expect(activeNavIds(`/catalog?group=${group}`, groups).itemId).toBe(`catalog:${group}`);
    expect(activeNavIds('/catalog?group=nope', groups).itemId).toBe('catalog:all');
  });

  it('returns nothing for unknown routes', () => {
    expect(activeNavIds('/nowhere', groups)).toEqual({ groupId: '', itemId: '' });
    expect(activeNavIds('/settings', navGroupsForRole('member'))).toEqual({ groupId: '', itemId: '' });
  });
});
