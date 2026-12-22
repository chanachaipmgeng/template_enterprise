import type { ModalMember, ModalTransaction } from './modal-model';

/** Sample lists the modal variants pick from. Real pages pass their own data. */
export interface ModalOption {
  id: string;
  text: string;
}

export const MODAL_JOBS: readonly ModalOption[] = [
  { id: 'dev', text: 'นักพัฒนาซอฟต์แวร์' },
  { id: 'design', text: 'นักออกแบบ' },
  { id: 'pm', text: 'ผู้จัดการโครงการ' },
  { id: 'sales', text: 'ฝ่ายขาย' },
  { id: 'hr', text: 'ทรัพยากรบุคคล' },
];

export const MODAL_LOCATIONS: readonly ModalOption[] = [
  { id: 'bkk', text: 'กรุงเทพมหานคร' },
  { id: 'cnx', text: 'เชียงใหม่' },
  { id: 'hkt', text: 'ภูเก็ต' },
  { id: 'kkc', text: 'ขอนแก่น' },
];

export const MODAL_STATUSES: readonly ModalOption[] = [
  { id: 'new', text: 'ใหม่' },
  { id: 'contacted', text: 'ติดต่อแล้ว' },
  { id: 'qualified', text: 'มีแนวโน้ม' },
  { id: 'won', text: 'ปิดการขาย' },
];

export const MODAL_SOURCES: readonly ModalOption[] = [
  { id: 'web', text: 'เว็บไซต์' },
  { id: 'event', text: 'งานอีเวนต์' },
  { id: 'referral', text: 'ผู้แนะนำ' },
  { id: 'ads', text: 'โฆษณา' },
];

export const MODAL_TIMEZONES: readonly ModalOption[] = [
  { id: 'bkk', text: '(UTC+07:00) กรุงเทพฯ' },
  { id: 'sgp', text: '(UTC+08:00) สิงคโปร์' },
  { id: 'tyo', text: '(UTC+09:00) โตเกียว' },
  { id: 'lon', text: '(UTC+00:00) ลอนดอน' },
];

export const MODAL_TAGS: readonly ModalOption[] = [
  { id: 'vip', text: 'ลูกค้าสำคัญ' },
  { id: 'partner', text: 'พาร์ตเนอร์' },
  { id: 'trial', text: 'ทดลองใช้' },
  { id: 'renew', text: 'ต่ออายุ' },
];

export const MODAL_PRIORITIES: readonly ModalOption[] = [
  { id: 'low', text: 'ต่ำ' },
  { id: 'normal', text: 'ปกติ' },
  { id: 'high', text: 'สูง' },
  { id: 'urgent', text: 'ด่วน' },
];

export const MODAL_PEOPLE: readonly ModalOption[] = [
  { id: 'p1', text: 'สมชาย ใจดี' },
  { id: 'p2', text: 'วิภา รักงาน' },
  { id: 'p3', text: 'นภา ศรีสุข' },
  { id: 'p4', text: 'ปกรณ์ แก้วมณี' },
];

export const MODAL_ROLES: readonly ModalOption[] = [
  { id: 'viewer', text: 'ผู้ชม' },
  { id: 'editor', text: 'ผู้แก้ไข' },
  { id: 'admin', text: 'ผู้ดูแล' },
];

export const MODAL_MEMBERS: readonly ModalMember[] = [
  { id: 'm1', name: 'สมชาย ใจดี', email: 'somchai@demo.local', status: 'active', role: 'admin' },
  { id: 'm2', name: 'วิภา รักงาน', email: 'wipa@demo.local', status: 'active', role: 'editor' },
  { id: 'm3', name: 'นภา ศรีสุข', email: 'napa@demo.local', status: 'invited', role: 'viewer' },
  { id: 'm4', name: 'ปกรณ์ แก้วมณี', email: 'pakorn@demo.local', status: 'active', role: 'editor' },
  { id: 'm5', name: 'ธนา วงศ์สกุล', email: 'thana@demo.local', status: 'paused', role: 'viewer' },
  { id: 'm6', name: 'ลลิตา สุขสันต์', email: 'lalita@demo.local', status: 'invited', role: 'viewer' },
];

export const MODAL_TRANSACTIONS: readonly ModalTransaction[] = [
  { id: 'TX-1042', customer: 'บริษัท ภูผา จำกัด', email: 'billing@phupha.example', invoice: 'INV-2026-0412', description: 'ค่าบริการรายเดือน', amount: 12900 },
  { id: 'TX-1043', customer: 'ร้านดอกไม้บ้านสวน', email: 'shop@bansuan.example', invoice: 'INV-2026-0413', description: 'แพ็กเกจเริ่มต้น', amount: 2490 },
  { id: 'TX-1044', customer: 'คลินิกใจดี', email: 'office@jaidee.example', invoice: 'INV-2026-0414', description: 'เพิ่มผู้ใช้ 5 ราย', amount: 4750 },
  { id: 'TX-1045', customer: 'สตูดิโอสายลม', email: 'hello@sailom.example', invoice: 'INV-2026-0415', description: 'ค่าบริการรายปี', amount: 35880 },
  { id: 'TX-1046', customer: 'โรงเรียนอนุบาลดาว', email: 'admin@dao.example', invoice: 'INV-2026-0416', description: 'โมดูลรายงาน', amount: 8900.5 },
];
