import { localeSignal, t } from './i18n';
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
  roles?: readonly AccessRole[];
  children?: SidebarSubItem[];
};

export type SidebarSection = {
  id: string;
  label: string;
  items: SidebarNavItem[];
};

export const NAV_SECTIONS: readonly SidebarSection[] = [
  {
    id: 'workspace',
    label: 'พื้นที่ทำงาน',
    items: [
      {
        id: 'hub-home',
        text: 'หน้าแรก',
        iconCss: 'e-icons e-home',
        route: '/home',
        exact: true,
      },
      {
        id: 'hub-records',
        text: 'รายการ',
        iconCss: 'e-icons e-table',
        route: '/records',
      },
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
      {
        id: 'hub-settings',
        text: 'ตั้งค่า',
        iconCss: 'e-icons e-settings',
        route: '/settings',
        roles: ['admin', 'lead'],
      },
    ],
  },
];

const NAV_TEXT: Record<string, 'navHome' | 'navRecords' | 'navCatalog' | 'navShowcase' | 'navSettings'> = {
  'hub-home': 'navHome',
  'hub-records': 'navRecords',
  'hub-catalog': 'navCatalog',
  'hub-showcase': 'navShowcase',
  'hub-settings': 'navSettings',
};

export function navForRole(role: AccessRole | null): SidebarSection[] {
  localeSignal();
  return NAV_SECTIONS.map((section) => ({
    ...section,
    label: t('navWorkspace'),
    items: section.items
      .filter((item) => !item.roles || (role != null && item.roles.includes(role)))
      .map((item) => ({ ...item, text: t(NAV_TEXT[item.id] ?? 'navHome') })),
  })).filter((section) => section.items.length > 0);
}
