import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';
import {
  SF_CATALOG,
  SF_CATALOG_GROUPS,
  type CatalogGroupId,
  type SfCatalogEntry,
  catalogEntryById,
} from '../catalog/sf-catalog.registry';

export interface ShowcaseDemo {
  id: string;
  label: string;
  description: string;
  icon: string;
  group: CatalogGroupId;
  status: SfCatalogEntry['status'];
}

const GROUP_LABEL_TH: Record<CatalogGroupId, string> = {
  'smart-components': 'สมาร์ท',
  grids: 'กริด',
  'interactive-chat': 'แชท',
  'file-viewers': 'ตัวแก้ไขไฟล์',
  layout: 'เลย์เอาต์',
  'data-visualization': 'แผนภาพ',
  buttons: 'ปุ่ม',
  calendars: 'ปฏิทิน',
  inputs: 'อินพุต',
  forms: 'ฟอร์ม',
  dropdowns: 'ดรอปดาวน์',
  navigation: 'นำทาง',
  notifications: 'แจ้งเตือน',
};

const GROUP_ICON: Record<CatalogGroupId, string> = {
  'smart-components': 'e-icons e-search',
  grids: 'e-icons e-table',
  'interactive-chat': 'e-icons e-people',
  'file-viewers': 'e-icons e-edit',
  layout: 'e-icons e-grid-view',
  'data-visualization': 'e-icons e-chart',
  buttons: 'e-icons e-check',
  calendars: 'e-icons e-day',
  inputs: 'e-icons e-description',
  forms: 'e-icons e-file',
  dropdowns: 'e-icons e-copy',
  navigation: 'e-icons e-menu',
  notifications: 'e-icons e-circle-info',
}

/** Thai menu labels for every Syncfusion catalog id. */
const LABEL_TH: Record<string, string> = {
  'smart-paste': 'วางอัจฉริยะ',
  'smart-textarea': 'ข้อความอัจฉริยะ',
  datagrid: 'ตารางข้อมูล',
  'pivot-table': 'พีวอต',
  'tree-grid': 'กริดต้นไม้',
  'ai-assistview': 'ผู้ช่วย AI',
  'chat-ui': 'แชท UI',
  'inline-ai-assist': 'ผู้ช่วยแทรกแถว',
  'in-place-editor': 'แก้ไขในที่',
  'rich-text-editor': 'แก้ไขข้อความสมบูรณ์',
  'modern-rich-text-editor': 'แก้ไขข้อความสมัยใหม่',
  'markdown-editor': 'แก้ไขมาร์กดาวน์',
  'image-editor': 'แก้ไขภาพ',
  'block-editor': 'แก้ไขบล็อก',
  avatar: 'อวาตาร์',
  card: 'การ์ด',
  dialog: 'ไดอะล็อก',
  'predefined-dialogs': 'ไดอะล็อกสำเร็จรูป',
  listview: 'รายการ',
  tooltip: 'คำใบ้',
  splitter: 'ตัวแบ่ง',
  'dashboard-layout': 'เลย์เอาต์แดชบอร์ด',
  timeline: 'ไทม์ไลน์',
  charts: 'กราฟ',
  'chart-3d': 'กราฟ 3 มิติ',
  'circular-chart-3d': 'กราฟวงกลม 3 มิติ',
  'stock-chart': 'กราฟหุ้น',
  'arc-gauge': 'เกจโค้ง',
  'circular-gauge': 'เกจวงกลม',
  diagram: 'ไดอะแกรม',
  heatmap: 'ฮีตแมป',
  'linear-gauge': 'เกจเส้น',
  maps: 'แผนที่',
  'range-selector': 'เลือกช่วง',
  'smith-chart': 'กราฟสมิธ',
  barcode: 'บาร์โค้ด',
  sparkline: 'สปาร์กไลน์',
  treemap: 'ทรีแมป',
  'bullet-chart': 'กราฟกระสุน',
  kanban: 'คัมบัง',
  sankey: 'แซงกี้',
  button: 'ปุ่ม',
  'button-group': 'กลุ่มปุ่ม',
  'dropdown-menu': 'เมนูดรอปดาวน์',
  'progress-button': 'ปุ่มคืบหน้า',
  'split-button': 'ปุ่มแยก',
  chips: 'ชิป',
  fab: 'ปุ่มลอย',
  'speed-dial': 'สปีดไดอัล',
  scheduler: 'ตารางเวลา',
  calendar: 'ปฏิทิน',
  datepicker: 'เลือกวันที่',
  daterangepicker: 'เลือกช่วงวันที่',
  datetimepicker: 'เลือกวันและเวลา',
  timepicker: 'เลือกเวลา',
  gantt: 'แกนต์',
  textbox: 'กล่องข้อความ',
  textarea: 'พื้นที่ข้อความ',
  'input-mask': 'มาสก์อินพุต',
  numeric: 'ตัวเลข',
  'radio-button': 'ตัวเลือกเดียว',
  checkbox: 'ช่องทำเครื่องหมาย',
  'color-picker': 'เลือกสี',
  'file-upload': 'อัปโหลดไฟล์',
  slider: 'สไลเดอร์',
  'toggle-switch': 'สวิตช์',
  signature: 'ลายเซ็น',
  rating: 'คะแนน',
  'otp-input': 'รหัส OTP',
  'speech-to-text': 'พูดเป็นข้อความ',
  'form-validation': 'ตรวจฟอร์ม',
  'query-builder': 'สร้างคิวรี',
  'form-builder': 'สร้างฟอร์ม',
  'form-renderer': 'เรนเดอร์ฟอร์ม',
  autocomplete: 'เติมข้อความอัตโนมัติ',
  combobox: 'คอมโบบ็อกซ์',
  'dropdown-list': 'รายการดรอปดาวน์',
  'dropdown-tree': 'ต้นไม้ดรอปดาวน์',
  multiselect: 'เลือกหลายรายการ',
  mention: 'เมนชัน',
  'list-box': 'กล่องรายการ',
  'multicolumn-combobox': 'คอมโบบหลายคอลัมน์',
  accordion: 'แอคคอร์เดียน',
  appbar: 'แถบแอป',
  breadcrumb: 'เส้นทางหน้า',
  carousel: 'แครูเซล',
  'context-menu': 'เมนูคลิกขวา',
  'menu-bar': 'แถบเมนู',
  sidebar: 'แถบข้าง',
  tabs: 'แท็บ',
  toolbar: 'แถบเครื่องมือ',
  ribbon: 'ริบบอน',
  treeview: 'มุมมองต้นไม้',
  'file-manager': 'จัดการไฟล์',
  stepper: 'ขั้นตอน',
  message: 'ข้อความ',
  badge: 'ป้าย',
  toast: 'โทสต์',
  'progress-bar': 'แถบคืบหน้า',
  skeleton: 'โครงร่างโหลด',
};

function toShowcaseDemo(entry: SfCatalogEntry): ShowcaseDemo {
  const label = LABEL_TH[entry.id] ?? entry.label;
  const groupLabel = GROUP_LABEL_TH[entry.group] ?? entry.group;
  const gap = entry.status === 'missing' ? ' · ช่องว่าง' : entry.preview ? ' · พรีวิว' : '';
  return {
    id: entry.id,
    label,
    description: `${groupLabel}${gap}`,
    icon: GROUP_ICON[entry.group] ?? 'e-icons e-circle-info',
    group: entry.group,
    status: entry.status,
  };
}

/**
 * One panel per Syncfusion catalog registry item (100).
 * Order matches the catalog menu. Demo bodies come from the registry loaders.
 */
export const SHOWCASE_DEMOS: readonly ShowcaseDemo[] = SF_CATALOG.map(toShowcaseDemo);

const DEMO_IDS = new Set(SHOWCASE_DEMOS.map((demo) => demo.id));

export function resolveShowcaseDemo(id: string | null | undefined): string {
  return id && DEMO_IDS.has(id) ? id : SHOWCASE_DEMOS[0]!.id;
}

export function showcaseNavItems(): AsideNavItem[] {
  return SHOWCASE_DEMOS.map((demo) => ({
    id: demo.id,
    label: demo.label,
    description: demo.description,
    icon: demo.icon,
    badge: demo.status === 'missing' ? 'ช่องว่าง' : null,
    badgeTone: demo.status === 'missing' ? 'secondary' : undefined,
  }));
}

export function showcaseDemoMeta(id: string): ShowcaseDemo | undefined {
  return SHOWCASE_DEMOS.find((demo) => demo.id === id);
}

export function showcaseGroupLabel(id: CatalogGroupId): string {
  return GROUP_LABEL_TH[id] ?? SF_CATALOG_GROUPS.find((group) => group.id === id)?.label ?? id;
}

export function showcaseCatalogEntry(id: string): SfCatalogEntry | undefined {
  return catalogEntryById(id);
}

/** Guard: showcase menu must stay 1:1 with the catalog registry. */
if (SHOWCASE_DEMOS.length !== SF_CATALOG.length) {
  throw new Error(`Showcase demos (${SHOWCASE_DEMOS.length}) must match catalog (${SF_CATALOG.length})`);
}
for (const entry of SF_CATALOG) {
  if (!LABEL_TH[entry.id]) {
    throw new Error(`Missing Thai showcase label for catalog id: ${entry.id}`);
  }
}
