import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';

export interface ShowcaseDemo {
  id: string;
  label: string;
  description: string;
  icon: string;
}

/** One panel per entry. Order is the showcase menu order. */
export const SHOWCASE_DEMOS: readonly ShowcaseDemo[] = [
  { id: 'forms', label: 'ฟอร์ม', description: 'ช่องกรอก', icon: 'e-icons e-edit' },
  { id: 'grid', label: 'ตาราง', description: 'กริดรายการ', icon: 'e-icons e-table' },
  { id: 'drawer', label: 'ลิ้นชัก', description: 'รายละเอียดด้านข้าง', icon: 'e-icons e-description' },
  { id: 'kpi', label: 'ตัวชี้วัด', description: 'การ์ดตัวเลข', icon: 'e-icons e-chart' },
  { id: 'charts', label: 'กราฟ', description: 'พื้นที่และเส้น', icon: 'e-icons e-chart' },
  { id: 'tabs', label: 'แท็บ', description: 'แท็บขีดเส้น', icon: 'e-icons e-menu' },
  { id: 'workspace', label: 'พื้นที่ทำงาน', description: 'เมนูย่อยซ้าย', icon: 'e-icons e-grid-view' },
  { id: 'avatar', label: 'อวาตาร์', description: 'ตัวอักษรย่อ', icon: 'e-icons e-people' },
  { id: 'profile', label: 'โปรไฟล์', description: 'รายการ การ์ด แผง', icon: 'e-icons e-people' },
  { id: 'kanban', label: 'คัมบัง', description: 'คอลัมน์การ์ด', icon: 'e-icons e-table' },
  { id: 'schedule', label: 'ปฏิทิน', description: 'ปฏิทินและกำหนดการ', icon: 'e-icons e-clock' },
  { id: 'splitter', label: 'ตัวแบ่ง', description: 'ตัวแบ่งและขั้นตอน', icon: 'e-icons e-menu' },
  { id: 'gantt', label: 'แกนต์', description: 'งานโครงการ', icon: 'e-icons e-check' },
  { id: 'surface', label: 'ป้ายและข้อความ', description: 'สถานะ ชิป ข้อความ', icon: 'e-icons e-home' },
];

const DEMO_IDS = new Set(SHOWCASE_DEMOS.map((demo) => demo.id));

export function resolveShowcaseDemo(id: string | null | undefined): string {
  return id && DEMO_IDS.has(id) ? id : SHOWCASE_DEMOS[0].id;
}

export function showcaseNavItems(): AsideNavItem[] {
  return SHOWCASE_DEMOS.map((demo) => ({
    id: demo.id,
    label: demo.label,
    description: demo.description,
    icon: demo.icon,
  }));
}
