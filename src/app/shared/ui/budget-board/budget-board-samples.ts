import type { BudgetCardItem, BudgetLine } from './budget-board-model';

/** Sample data for the showcase. Real pages pass their own cards. Amounts are baht. */

/** Four optional modules of a website project. */
export const BUDGET_SAMPLE_ITEMS: readonly BudgetCardItem[] = [
  { id: 'pages', label: 'หน้าเพิ่มเติม', description: 'เล่าเรื่องได้มากขึ้น', amount: 18000, tone: 'violet', icon: 'doc' },
  { id: 'cms', label: 'ระบบจัดการเนื้อหา', description: 'อัปเดตเนื้อหาได้เอง', amount: 12000, tone: 'cyan', icon: 'sheet' },
  { id: 'motion', label: 'ภาพเคลื่อนไหว', description: 'ทำให้รายละเอียดมีชีวิต', amount: 24000, tone: 'coral', icon: 'sparkle' },
  { id: 'seo', label: 'SEO พื้นฐาน', description: 'ให้คนค้นเจอง่ายขึ้น', amount: 9000, tone: 'good', icon: 'search' },
];

/** The part every project pays, drawn first in the panel. */
export const BUDGET_SAMPLE_BASE: BudgetLine = {
  id: 'base',
  label: 'ค่าพื้นฐานเว็บไซต์',
  amount: 45000,
  tone: 'teal',
};
