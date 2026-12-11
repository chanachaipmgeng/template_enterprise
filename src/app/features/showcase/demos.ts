import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';
import { catalogEntryById } from '../catalog/sf-catalog.registry';

export interface ShowcaseDemo {
  id: string;
  label: string;
  description: string;
  icon: string;
}

/**
 * Composed screens that are not a 1:1 Syncfusion catalog item.
 * Component-level demos live only under /catalog/:id.
 */
export const SHOWCASE_DEMOS: readonly ShowcaseDemo[] = [
  { id: 'forms', label: 'ฟอร์ม', description: 'ช่องกรอก', icon: 'e-icons e-edit' },
  { id: 'grid', label: 'ตาราง', description: 'กริดรายการ', icon: 'e-icons e-table' },
  { id: 'drawer', label: 'ลิ้นชัก', description: 'รายละเอียดด้านข้าง', icon: 'e-icons e-description' },
  { id: 'kpi', label: 'ตัวชี้วัด', description: 'การ์ดตัวเลข', icon: 'e-icons e-chart' },
  { id: 'workspace', label: 'พื้นที่ทำงาน', description: 'เมนูย่อยซ้าย', icon: 'e-icons e-grid-view' },
  { id: 'profile', label: 'โปรไฟล์', description: 'รายการ การ์ด แผง', icon: 'e-icons e-people' },
  { id: 'schedule', label: 'ปฏิทิน', description: 'ปฏิทินและกำหนดการ', icon: 'e-icons e-clock' },
  { id: 'surface', label: 'ป้ายและข้อความ', description: 'สถานะ ชิป ข้อความ', icon: 'e-icons e-home' },
];

const DEMO_IDS = new Set(SHOWCASE_DEMOS.map((demo) => demo.id));

for (const demo of SHOWCASE_DEMOS) {
  if (catalogEntryById(demo.id)) {
    throw new Error(`Showcase composed demo "${demo.id}" collides with a catalog item — use /catalog/${demo.id}`);
  }
}

export function resolveShowcaseDemo(id: string | null | undefined): string {
  return id && DEMO_IDS.has(id) ? id : SHOWCASE_DEMOS[0]!.id;
}

export function showcaseNavItems(): AsideNavItem[] {
  return SHOWCASE_DEMOS.map((demo) => ({
    id: demo.id,
    label: demo.label,
    description: demo.description,
    icon: demo.icon,
  }));
}

export function isComposedShowcaseDemo(id: string | null | undefined): boolean {
  return !!id && DEMO_IDS.has(id);
}
