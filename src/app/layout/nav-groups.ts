import { t } from '../core/i18n';
import type { NavGroup } from '../core/navigation';
import type { AccessRole } from '../core/session';
import { SF_CATALOG_GROUPS, catalogEntryById } from '../features/catalog/sf-catalog.registry';
import { SHOWCASE_GROUPS, isShowcaseGroup, showcaseDemoById } from '../features/showcase/demos';

/** Layer-1 / layer-2 data for the nested sidebar. Other layouts keep using `navForRole`. */
export function navGroupsForRole(role: AccessRole | null, showCatalog = true): NavGroup[] {
  const groups: NavGroup[] = [
    {
      id: 'workspace',
      text: t('navWorkspace'),
      iconCss: 'e-icons e-home',
      items: [
        { id: 'hub-home', text: t('navHome'), route: '/home', iconCss: 'e-icons e-home' },
        { id: 'hub-portal', text: t('navPortal'), route: '/portal', iconCss: 'e-icons e-user' },
        { id: 'hub-dashboard', text: t('navDashboard'), route: '/dashboard', iconCss: 'e-icons e-chart' },
        { id: 'hub-records', text: t('navRecords'), route: '/records', iconCss: 'e-icons e-table' },
      ],
    },
    {
      id: 'catalog',
      text: t('navCatalog'),
      iconCss: 'e-icons e-grid-view',
      items: [
        { id: 'catalog:all', text: t('navAll'), route: '/catalog' },
        ...SF_CATALOG_GROUPS.map((group) => ({
          id: `catalog:${group.id}`,
          text: group.label,
          route: '/catalog',
          queryParams: { group: group.id },
        })),
      ],
    },
    {
      id: 'showcase',
      text: t('navShowcase'),
      iconCss: 'e-icons e-description',
      items: [
        { id: 'showcase:all', text: t('navAll'), route: '/showcase' },
        ...SHOWCASE_GROUPS.map((group) => ({
          id: `showcase:${group.id}`,
          text: t(group.labelKey),
          route: '/showcase',
          queryParams: { group: group.id },
          iconCss: group.icon,
        })),
      ],
    },
    {
      id: 'settings',
      text: t('navSettings'),
      iconCss: 'e-icons e-settings',
      pinned: true,
      roles: ['admin', 'lead'],
      items: [{ id: 'hub-settings', text: t('navSettings'), route: '/settings', iconCss: 'e-icons e-settings' }],
    },
  ];
  return groups.filter(
    (group) =>
      (showCatalog || group.id !== 'catalog') && (!group.roles || (role != null && group.roles.includes(role))),
  );
}

export interface ActiveNav {
  groupId: string;
  itemId: string;
}

const NONE: ActiveNav = { groupId: '', itemId: '' };

/** Which layer-1 group and layer-2 link a URL belongs to. Pure, so the shell and specs share it. */
export function activeNavIds(url: string, groups: readonly NavGroup[]): ActiveNav {
  const [pathAndQuery] = url.split('#');
  const [rawPath, query = ''] = pathAndQuery.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const has = (itemId: string) => groups.some((group) => group.items.some((item) => item.id === itemId));

  if (path === '/catalog' || path.startsWith('/catalog/')) {
    const entryId = path.startsWith('/catalog/') ? decodeURIComponent(path.slice('/catalog/'.length)) : '';
    const fromEntry = entryId ? catalogEntryById(entryId)?.group : undefined;
    const fromQuery = new URLSearchParams(query).get('group') ?? undefined;
    const candidate = `catalog:${fromEntry ?? fromQuery ?? 'all'}`;
    return has('catalog:all') ? { groupId: 'catalog', itemId: has(candidate) ? candidate : 'catalog:all' } : NONE;
  }

  if (path === '/showcase' || path.startsWith('/showcase/')) {
    const demoId = path.startsWith('/showcase/') ? decodeURIComponent(path.slice('/showcase/'.length)) : '';
    const fromQuery = new URLSearchParams(query).get('group');
    const fromDemo = demoId ? showcaseDemoById(demoId)?.group : undefined;
    const group = isShowcaseGroup(fromQuery) ? fromQuery : fromDemo;
    const candidate = `showcase:${group ?? 'all'}`;
    return has('showcase:all') ? { groupId: 'showcase', itemId: has(candidate) ? candidate : 'showcase:all' } : NONE;
  }

  let best: { group: NavGroup; itemId: string; length: number } | undefined;
  for (const group of groups) {
    for (const item of group.items) {
      const route = item.route;
      if (route === '/catalog' || route.startsWith('/showcase')) continue;
      if ((path === route || path.startsWith(`${route}/`)) && (!best || route.length > best.length)) {
        best = { group, itemId: item.id, length: route.length };
      }
    }
  }
  return best ? { groupId: best.group.id, itemId: best.itemId } : NONE;
}
