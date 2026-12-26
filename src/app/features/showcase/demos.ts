import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';
import { localeSignal, t, type MessageKey } from '../../core/i18n';
import { catalogEntryById } from '../catalog/sf-catalog.registry';

export type ShowcaseGroupId = 'recipes' | 'kits' | 'blocks' | 'ai';

export interface ShowcaseDemo {
  id: string;
  label: string;
  description: string;
  icon: string;
  group: ShowcaseGroupId;
}

export const SHOWCASE_GROUPS: readonly { id: ShowcaseGroupId; labelKey: MessageKey; icon: string }[] = [
  { id: 'recipes', labelKey: 'showcaseGroupRecipes', icon: 'e-icons e-description' },
  { id: 'kits', labelKey: 'showcaseGroupKits', icon: 'e-icons e-grid-view' },
  { id: 'blocks', labelKey: 'showcaseGroupBlocks', icon: 'e-icons e-copy' },
  { id: 'ai', labelKey: 'showcaseGroupAi', icon: 'e-icons e-chat' },
];

/**
 * Page recipes, wrapper kits, and UI-block galleries. Component galleries live under /catalog/:id.
 * Ids must never collide with SF_CATALOG entry ids (assert below).
 */
export const SHOWCASE_DEMOS: readonly ShowcaseDemo[] = [
  { id: 'team', label: 'ทีม', description: 'สูตรหน้า: ส่วนหัวแท็บ การ์ดสถิติ กราฟ ไทล์ รายชื่อ และกล่องเชิญคน', icon: 'e-icons e-people', group: 'recipes' },
  { id: 'inbox', label: 'กล่องข้อความ', description: 'สูตรหน้า: กล่องจดหมาย app-email-inbox พร้อมหน้าต่างเขียนข้อความ', icon: 'e-icons e-comment-show', group: 'recipes' },
  { id: 'month-calendar', label: 'ปฏิทินเดือน', description: 'สูตรหน้า: ส่วนหัวแท็บ ตารางเดือน รายการของวัน และกล่องสร้างนัด', icon: 'e-icons e-day', group: 'recipes' },
  { id: 'incidents', label: 'เหตุการณ์', description: 'สูตรหน้า: ส่วนหัวแท็บ ชิปกรอง กระดานสถานะ ลิ้นชักรายละเอียด และกล่องสร้างเหตุ', icon: 'e-icons e-clock', group: 'recipes' },
  { id: 'orgchart', label: 'ผังองค์กร', description: 'สูตรหน้า: ผังสายงาน ค้นหา กรองหน่วยงาน และกล่องรายละเอียดคน', icon: 'e-icons e-people', group: 'recipes' },
  { id: 'sign-in', label: 'เข้าสู่ระบบ', description: 'สูตรหน้า: ฟอร์มเข้าสู่ระบบสองฝั่ง การ์ดกระจก ตรวจช่องว่าง และขอรีเซ็ตในเครื่อง', icon: 'e-icons e-lock', group: 'recipes' },
  { id: 'company', label: 'ข้อมูลองค์กร', description: 'สูตรหน้า: แท็บประวัติกับวิสัยทัศน์บนเวทีแสงลอยและการ์ดกระจก', icon: 'e-icons e-home', group: 'recipes' },
  { id: 'forms', label: 'ฟอร์ม', description: 'แบบคำขอหนึ่งใบ', icon: 'e-icons e-edit', group: 'kits' },
  { id: 'intake', label: 'ตัวช่วยกรอก', description: 'รายการซ้ายและขั้นตอนยืนยัน', icon: 'e-icons e-circle-check', group: 'kits' },
  { id: 'grid', label: 'ตาราง', description: 'หน้ารายการคำขอ', icon: 'e-icons e-table', group: 'kits' },
  { id: 'drawer', label: 'ลิ้นชัก', description: 'รายละเอียดรายการและหน้าต่างสรุป', icon: 'e-icons e-description', group: 'kits' },
  { id: 'board', label: 'กระดานงาน', description: 'ลากการ์ดตามสถานะ', icon: 'e-icons e-copy', group: 'kits' },
  { id: 'schedule', label: 'ปฏิทิน', description: 'ปฏิทินและนัดหมาย', icon: 'e-icons e-clock', group: 'kits' },
  { id: 'plan', label: 'แผนงาน', description: 'แกนต์ ต้นไม้งาน และผังส่งต่อ', icon: 'e-icons e-day', group: 'kits' },
  { id: 'kpi', label: 'ตัวชี้วัด', description: 'แดชบอร์ดตัวเลขปฏิบัติการ', icon: 'e-icons e-chart', group: 'kits' },
  { id: 'insights', label: 'วิเคราะห์', description: 'รายงานเจาะภาระงาน', icon: 'e-icons e-chart', group: 'kits' },
  { id: 'workspace', label: 'พื้นที่ทำงาน', description: 'มินิแอปในคอลัมน์หลัก', icon: 'e-icons e-grid-view', group: 'kits' },
  { id: 'files', label: 'แฟ้ม', description: 'แฟ้มและรูปของคำขอ', icon: 'e-icons e-folder-open', group: 'kits' },
  { id: 'editors', label: 'บันทึก', description: 'บันทึกประชุมและคำสั่งเอกสาร', icon: 'e-icons e-file', group: 'kits' },
  { id: 'assist', label: 'ผู้ช่วย', description: 'แชททีมและผู้ช่วย', icon: 'e-icons e-comment-show', group: 'kits' },
  { id: 'profile', label: 'โปรไฟล์', description: 'คนในทีม', icon: 'e-icons e-people', group: 'kits' },
  { id: 'surface', label: 'ป้ายและข้อความ', description: 'สถานะ ชิป ข้อความ', icon: 'e-icons e-home', group: 'kits' },
  { id: 'headers', label: 'ส่วนหัวหน้า', description: 'ส่วนหัว 13 แบบ แท็บ ตัวกรอง เส้นทาง และปุ่มลัด', icon: 'e-icons e-menu', group: 'blocks' },
  { id: 'search', label: 'ช่องค้นหา', description: 'ช่องค้นหา 5 แบบ แยกหมวด ประวัติ รายชื่อ และชิปตัวกรอง', icon: 'e-icons e-search', group: 'blocks' },
  { id: 'pagination', label: 'การแบ่งหน้า', description: 'แบ่งหน้าแบบเลือกหน้าด้วยวงกลม พร้อมจำนวนต่อหน้าและสรุป', icon: 'e-icons e-chevron-right', group: 'blocks' },
  { id: 'reviews', label: 'คะแนนและรีวิว', description: 'บล็อกคะแนน 6 แบบ สรุปดาว การ์ดรีวิว แบบสอบถามหน้าตาและตัวเลข คะแนนตามหมวด และถูกใจ', icon: 'e-icons e-favorite', group: 'blocks' },
  { id: 'chart-blocks', label: 'บล็อกกราฟ', description: 'กราฟ 7 แบบ แท่ง เส้น พื้นที่ และจุดกระจาย พร้อมตัวเลขหลัก ตัวกรอง และคำอธิบายสี', icon: 'e-icons e-chart', group: 'blocks' },
  { id: 'calendar-blocks', label: 'บล็อกปฏิทิน', description: 'ปฏิทิน 4 แบบ ดูด่วน รายการประชุม งานที่ต้องทำ และไทม์ไลน์การลา พร้อมจุดบอกวันที่มีรายการ', icon: 'e-icons e-day', group: 'blocks' },
  { id: 'grid-blocks', label: 'บล็อกตาราง', description: 'ตาราง 6 แบบ เลือกหลายแถว ตัวกรองสถานะ สรุปยอด แก้ไขและลบ จัดอันดับ และสิทธิ์การใช้งาน พร้อมแถวที่ไล่เข้าทีละแถว', icon: 'e-icons e-grid-view', group: 'blocks' },
  { id: 'stat-blocks', label: 'บล็อกสถิติ', description: 'การ์ดตัวเลขสถิติ 12 แบบ เทียบช่วงก่อน ไอคอน เส้นแนวโน้ม และความคืบหน้าเป้าหมาย', icon: 'e-icons e-chart', group: 'blocks' },
  { id: 'notification-blocks', label: 'บล็อกแจ้งเตือน', description: 'การแจ้งเตือน 10 แบบ แผง แถบข้าง การ์ดยืนยัน โปรโมต และแจ้งข้อผิดพลาด', icon: 'e-icons e-description', group: 'blocks' },
  { id: 'filter-blocks', label: 'บล็อกตัวกรอง', description: 'แผงตัวกรอง 8 แบบ รายการเลือก เงื่อนไขขั้นสูง แบ่งกลุ่ม แท็บ ช่องติ๊ก ค้นหา ชิป และส่วนพับเก็บ', icon: 'e-icons e-filter', group: 'blocks' },
  { id: 'list-blocks', label: 'บล็อกรายการ', description: 'รายการ 11 แบบ งาน กล่องข้อความ แชต ตะกร้าสินค้า รหัสประเทศ จัดลำดับช่องด้วยการลากหรือคีย์บอร์ด และไฟล์', icon: 'e-icons e-list-unordered', group: 'blocks' },
  { id: 'tile-blocks', label: 'บล็อกไทล์', description: 'ไทล์ 5 แบบ ตั๋วงาน สินค้า ธุรกรรม จองรถโดยสาร และค้นหางาน พร้อมแถบค้นหาและตัวกรอง', icon: 'e-icons e-view-side', group: 'blocks' },
  { id: 'card-blocks', label: 'บล็อกการ์ด', description: 'การ์ด 15 แบบ ภาพปก ผู้เขียน ข้อดี ป้ายหมวด ภาพแยกซ้ายขวา คะแนนรีวิว และปุ่มดูเพิ่มเติม พร้อมแอนิเมชันเข้า ยก และกด', icon: 'e-icons e-image-caption', group: 'blocks' },
  { id: 'modal-blocks', label: 'บล็อกกล่องโต้ตอบ', description: 'กล่องโต้ตอบ 11 แบบ ฟอร์มหนึ่งและสองคอลัมน์ อะคอร์เดียน รายการเลือก ตาราง แท็บ ตัวแก้ไขข้อความ และบัญชีของฉัน พร้อมแอนิเมชันเข้า ออก และสั่นเมื่อส่งไม่ผ่าน', icon: 'e-icons e-window-maximize', group: 'blocks' },
  { id: 'email-blocks', label: 'บล็อกอีเมล', description: 'อีเมล 4 แบบ เขียนอีเมลพร้อมผู้รับแบบชิป Cc Bcc และไฟล์แนบ ตอบกลับ หน้าต่างข้อความใหม่ และกล่องจดหมายที่อ่าน ตอบ ส่งต่อ ติดดาว และลบได้', icon: 'e-icons e-email', group: 'blocks' },
  { id: 'faq-blocks', label: 'บล็อกคำถามที่พบบ่อย', description: 'คำถามที่พบบ่อย 6 แบบ อะคอร์เดียน ค้นหากับแท็ก แยกตามหมวด ถามผู้ช่วย AI โหวตพร้อมติดต่อทีมช่วยเหลือ และสองคอลัมน์ พร้อมแอนิเมชันคลี่คำตอบ', icon: 'e-icons e-help', group: 'blocks' },
  { id: 'spotlight-blocks', label: 'บล็อกไฮไลต์ประกาศและกิจกรรม', description: 'ไฮไลต์ 4 แบบ ขั้นตอนการใช้งาน กิจกรรมที่กำลังจะมาถึง ประกาศ และประกาศแบบกะทัดรัด รายการซ้ายกับการ์ดสื่อขวาที่เล่นต่ออัตโนมัติพร้อมปุ่มหยุดและแถบความคืบหน้า', icon: 'e-icons e-bell', group: 'blocks' },
  { id: 'budget-board-blocks', label: 'บล็อกการ์ดเลือกและสรุปงบ', description: 'การ์ดเลือกสีพาสเทล แผงสรุปงบสีเข้มพร้อมแถบสัดส่วน และบอร์ดรวมที่ยอดรวม ตัวนับ แถบ และรายการเปลี่ยนพร้อมกันเมื่อกดการ์ด', icon: 'e-icons e-chart', group: 'blocks' },
  { id: 'ai-dialog-blocks', label: 'บล็อกกล่องโต้ตอบ AI', description: 'กล่องโต้ตอบ AI 3 แบบ ตัวสร้างดีไซน์สองขั้นพร้อมรูปอ้างอิง ข้อเสนอแนะเพื่อปรับปรุง และสร้างลิงก์แชร์หน้าสาธารณะ', icon: 'e-icons e-chat', group: 'ai' },
  { id: 'ai-prompt-card-blocks', label: 'บล็อกการ์ดพรอมต์ AI', description: 'การ์ดพรอมต์ AI 4 แบบ เลือกประเภทเนื้อหาที่ให้สร้าง พรอมต์ที่บันทึกไว้พร้อมค้นหา บทบาทแบบกะทัดรัด และการ์ดมีภาพปกพร้อมปุ่มใช้และคัดลอก', icon: 'e-icons e-chat', group: 'ai' },
  { id: 'ai-chat-blocks', label: 'บล็อกแชต AI', description: 'แชต AI 4 แบบ ปุ่มจัดการคำตอบ แนบรูปพร้อมสร้างใหม่ ประวัติแชต และแผงผู้ช่วยมุมจอ พร้อมการพิมพ์คำตอบทีละตัวอักษร', icon: 'e-icons e-chat', group: 'ai' },
];

const DEMO_IDS = new Set(SHOWCASE_DEMOS.map((demo) => demo.id));
const GROUP_IDS = new Set(SHOWCASE_GROUPS.map((group) => group.id));

for (const demo of SHOWCASE_DEMOS) {
  if (catalogEntryById(demo.id)) {
    throw new Error(`Showcase composed demo "${demo.id}" collides with a catalog item — use /catalog/${demo.id}`);
  }
  if (!GROUP_IDS.has(demo.group)) {
    throw new Error(`Showcase demo "${demo.id}" has no group`);
  }
}

export function isShowcaseGroup(value: string | null | undefined): value is ShowcaseGroupId {
  return !!value && GROUP_IDS.has(value as ShowcaseGroupId);
}

export function showcaseDemoById(id: string | null | undefined): ShowcaseDemo | undefined {
  return SHOWCASE_DEMOS.find((demo) => demo.id === id);
}

export function firstShowcaseDemo(group?: string | null): ShowcaseDemo {
  if (isShowcaseGroup(group)) {
    return SHOWCASE_DEMOS.find((demo) => demo.group === group) ?? SHOWCASE_DEMOS[0]!;
  }
  return SHOWCASE_DEMOS[0]!;
}

export function resolveShowcaseDemo(id: string | null | undefined): string {
  return id && DEMO_IDS.has(id) ? id : SHOWCASE_DEMOS[0]!.id;
}

export function showcaseNavItems(group?: string | null): AsideNavItem[] {
  localeSignal();
  const only = isShowcaseGroup(group) ? group : '';
  return SHOWCASE_DEMOS.filter((demo) => !only || demo.group === only).map((demo) => {
    const meta = SHOWCASE_GROUPS.find((item) => item.id === demo.group);
    return {
      id: demo.id,
      label: demo.label,
      description: demo.description,
      icon: demo.icon,
      group: demo.group,
      groupLabel: meta ? t(meta.labelKey) : demo.group,
    };
  });
}

export function isComposedShowcaseDemo(id: string | null | undefined): boolean {
  return !!id && DEMO_IDS.has(id);
}
