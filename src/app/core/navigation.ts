import { t, type MessageKey } from './i18n';
import { AccessRole } from './session';

export type SidebarSubItem = {
  id: string;
  text: string;
  route: string;
  queryParams?: Record<string, string>;
  iconCss?: string;
  roles?: readonly AccessRole[];
};

export type SidebarNavItem = {
  id: string;
  text: string;
  iconCss: string;
  route: string;
  exact?: boolean;
  /** Not built yet: the link opens `/coming-soon` labelled with this item. */
  comingSoon?: boolean;
  queryParams?: Record<string, string>;
  roles?: readonly AccessRole[];
  children?: SidebarSubItem[];
};

export type SidebarSection = {
  id: string;
  label: string;
  items: SidebarNavItem[];
};

/** One link on layer 2 of the nested sidebar. */
export type NavLeaf = {
  id: string;
  text: string;
  route: string;
  queryParams?: Record<string, string>;
  iconCss?: string;
};

/** One icon on layer 1 of the nested sidebar; its leaves fill layer 2. */
export type NavGroup = {
  id: string;
  text: string;
  iconCss: string;
  /** Sits at the bottom of layer 1, apart from the main groups. */
  pinned?: boolean;
  roles?: readonly AccessRole[];
  items: NavLeaf[];
};

export const COMING_SOON_ROUTE = '/coming-soon';

const NAV_SECTIONS: readonly (Omit<SidebarSection, 'label'> & { labelKey: MessageKey })[] = [
  {
    id: 'workspace',
    labelKey: 'navWorkspace',
    items: [
      {
        id: 'hub-home',
        text: 'หน้าแรก',
        iconCss: 'e-icons e-home',
        route: '/home',
        exact: true,
      },
      {
        id: 'hub-portal',
        text: 'โต๊ะทำงาน',
        iconCss: 'e-icons e-user',
        route: '/portal',
        roles: ['admin', 'lead', 'member'],
      },
      {
        id: 'hub-dashboard',
        text: 'แดชบอร์ดงบประมาณ',
        iconCss: 'e-icons e-chart',
        route: '/dashboard',
        roles: ['admin', 'lead', 'member'],
      },
      {
        id: 'hub-records',
        text: 'รายการ',
        iconCss: 'e-icons e-table',
        route: '/records',
      },
      {
        id: 'hub-settings',
        text: 'ตั้งค่า',
        iconCss: 'e-icons e-settings',
        route: '/settings',
        roles: ['admin', 'lead'],
      },
    ],
  },
  {
    id: 'library',
    labelKey: 'navLibrary',
    items: [
      {
        id: 'hub-catalog',
        text: 'ชุดคอมโพเนนต์',
        iconCss: 'e-icons e-grid-view',
        route: '/catalog',
      },
      {
        id: 'hub-showcase',
        text: 'จอตัวอย่าง',
        iconCss: 'e-icons e-description',
        route: '/showcase',
      },
    ],
  },
];

const NAV_TEXT: Record<string, 'navHome' | 'navPortal' | 'navDashboard' | 'navRecords' | 'navCatalog' | 'navShowcase' | 'navSettings'> = {
  'hub-home': 'navHome',
  'hub-portal': 'navPortal',
  'hub-dashboard': 'navDashboard',
  'hub-records': 'navRecords',
  'hub-catalog': 'navCatalog',
  'hub-showcase': 'navShowcase',
  'hub-settings': 'navSettings',
};

export function navForRole(role: AccessRole | null, showCatalog = true): SidebarSection[] {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    label: t(section.labelKey),
    items: section.items
      .filter((item) => !item.roles || (role != null && item.roles.includes(role)))
      .filter((item) => showCatalog || item.id !== 'hub-catalog')
      .map((item) => {
        const text = t(NAV_TEXT[item.id] ?? 'navHome');
        return item.comingSoon
          ? { ...item, text, route: COMING_SOON_ROUTE, queryParams: { feature: text } }
          : { ...item, text };
      }),
  })).filter((section) => section.items.length > 0);
}
