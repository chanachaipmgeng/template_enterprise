import { HOUR_MS, isoAgo } from '../../core/time';
import type { CalendarEvent, CalendarLeave, CalendarTask } from '../../shared/ui/calendar/calendar-model';
import type { ChartMetric, ChartRevenueRow } from '../../shared/ui';
import type { ListChat } from '../../shared/ui/list/variants/list-chats';
import type { ListFile } from '../../shared/ui/list/variants/list-files';
import type { ListIconTask } from '../../shared/ui/list/variants/list-tasks-icons';
import type { ListTask } from '../../shared/ui/list/variants/list-tasks-check';
import type { SpotlightItem } from '../../shared/ui/spotlight/spotlight-model';
import { dayOffset } from './portal-model';

export interface PortalKpi {
  id: string;
  value: string;
  current: number;
  previous: number;
  invert: boolean;
  labelKey: string;
  detailKey: string;
  icon: string;
  accent: 'primary' | 'good' | 'amber' | 'bad' | 'violet' | 'cyan';
}

export interface PortalPunch {
  id: string;
  kind: 'in' | 'out';
  at: string;
}

export interface PortalStory {
  id: string;
  title: string;
  text: string;
  meta: string;
  tone: 'primary' | 'teal' | 'violet' | 'amber';
}

export interface PortalTimeFact {
  id: string;
  labelKey: string;
  value: string;
}

export interface PortalSnapshot {
  employeeId: string;
  team: string;
  kpis: readonly PortalKpi[];
  leaves: readonly CalendarLeave[];
  tasks: readonly CalendarTask[];
  chats: readonly ListChat[];
  approvals: readonly ListTask[];
  notices: readonly SpotlightItem[];
  punches: readonly PortalPunch[];
  files: readonly ListFile[];
  forms: readonly ListIconTask[];
  otLabels: readonly string[];
  otMetrics: readonly ChartMetric[];
  payRows: readonly ChartRevenueRow[];
  banners: readonly SpotlightItem[];
  news: readonly PortalStory[];
  activity: PortalStory;
  timeFacts: readonly PortalTimeFact[];
  shifts: readonly CalendarEvent[];
  leaveToday: number;
}

const TODAY = new Date();

function day(offset: number): Date {
  return dayOffset(TODAY, offset);
}

function hoursAgo(hours: number): string {
  return isoAgo(hours, HOUR_MS);
}

function weekdayShifts(base: Date): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const last = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  for (let date = 1; date <= last; date += 1) {
    const day = new Date(base.getFullYear(), base.getMonth(), date);
    const weekday = day.getDay();
    if (weekday === 0 || weekday === 6) continue;
    events.push({
      id: `shift-${date}`,
      title: 'กะปกติ',
      date: dayOffset(day, 0),
      start: '08:00',
      end: '17:00',
    });
  }
  events.push({
    id: 'meet-today',
    title: 'ประชุมทีมผลิตภัณฑ์',
    date: dayOffset(base, 0),
    start: '12:00',
    end: '12:30',
    online: true,
  });
  return events;
}

/** Demo snapshot for the employee desk. Dates sit near today so the calendars always look current. */
export const PORTAL_SEED: PortalSnapshot = {
  employeeId: 'EMP-2048',
  team: 'ทีมผลิตภัณฑ์',
  kpis: [
    { id: 'present', value: '18', current: 18, previous: 17, invert: false, labelKey: 'portalKpiPresent', detailKey: 'portalKpiPresentDetail', icon: 'e-icons e-check', accent: 'good' },
    { id: 'late', value: '2', current: 2, previous: 3, invert: true, labelKey: 'portalKpiLate', detailKey: 'portalKpiLateDetail', icon: 'e-icons e-clock', accent: 'amber' },
    { id: 'absent', value: '0', current: 0, previous: 1, invert: true, labelKey: 'portalKpiAbsent', detailKey: 'portalKpiAbsentDetail', icon: 'e-icons e-circle-close', accent: 'bad' },
    { id: 'personal', value: '1', current: 1, previous: 1, invert: true, labelKey: 'portalKpiPersonal', detailKey: 'portalKpiPersonalDetail', icon: 'e-icons e-user', accent: 'violet' },
    { id: 'sick', value: '1', current: 1, previous: 2, invert: true, labelKey: 'portalKpiSick', detailKey: 'portalKpiSickDetail', icon: 'e-icons e-circle-info', accent: 'cyan' },
    { id: 'ot', value: '6.5', current: 6.5, previous: 5, invert: false, labelKey: 'portalKpiOt', detailKey: 'portalKpiOtDetail', icon: 'e-icons e-chart', accent: 'primary' },
  ],
  leaves: [
    { id: 'l1', date: day(-12), type: 'ลาป่วย', status: 'approved', note: 'ใบรับรองแพทย์แนบแล้ว' },
    { id: 'l2', date: day(-2), type: 'ลากิจ', status: 'approved', note: 'ไปติดต่อราชการช่วงเช้า' },
    { id: 'l3', date: day(4), endDate: day(6), type: 'ลาพักร้อน', status: 'approved', note: 'เดินทางต่างจังหวัด' },
    { id: 'l4', date: day(11), type: 'ลากิจ', status: 'pending', note: 'ธุระส่วนตัว' },
    { id: 'l5', date: day(24), type: 'ลาพักร้อน', status: 'pending', note: 'หยุดยาวหลังปีใหม่' },
  ],
  tasks: [
    { id: 't1', title: 'อ่านเอกสารข้อกำหนดระบบใหม่', date: day(0), start: '09:00', end: '11:00', done: true },
    { id: 't2', title: 'ประชุมกับลูกค้า', date: day(0), start: '12:00', end: '12:30', done: false },
    { id: 't3', title: 'ตอบอีเมลที่ค้าง', date: day(0), start: '15:00', end: '16:00', done: false },
    { id: 't4', title: 'สรุปงานประจำวัน', date: day(0), start: '16:30', end: '17:00', done: false },
    { id: 't5', title: 'เตรียมสไลด์นำเสนอ', date: day(1), start: '10:00', end: '12:00', done: false },
    { id: 't6', title: 'ตรวจรับงานออกแบบ', date: day(1), start: '14:00', end: '15:30', done: false },
    { id: 't7', title: 'ส่งรายงานก่อนลาพักร้อน', date: day(3), start: '09:30', end: '11:00', done: false },
  ],
  chats: [
    { id: 'c1', name: 'วิภา ศรีสุข', last: 'ส่งสไลด์ประชุมพรุ่งนี้ได้ไหมคะ', time: '10:24', unread: 2 },
    { id: 'c2', name: 'ธนากร ทองดี', last: 'รับทราบครับ จะอัปเดตสถานะให้', time: '09:41' },
    { id: 'c3', name: 'นภา รุ่งเรือง', last: 'ขอบคุณสำหรับข้อมูลค่ะ', time: 'เมื่อวาน', unread: 1 },
    { id: 'c4', name: 'สมชาย ใจดี', last: 'นัดคุยสเปกช่วงบ่ายนะ', time: 'เมื่อวาน' },
    { id: 'c5', name: 'ปรียา วัฒนกุล', last: 'ฝากดูใบเบิกค่าเดินทางให้หน่อยค่ะ', time: 'จันทร์', unread: 1 },
    { id: 'c6', name: 'ทีมผลิตภัณฑ์', last: 'สรุปสปรินต์อยู่ที่โฟลเดอร์กลางแล้ว', time: 'จันทร์' },
  ],
  approvals: [
    { id: 'a1', title: 'คำขอลาพักร้อน 3 วัน', description: 'วิภา ศรีสุข · 27–29 ธ.ค.', due: 'วันนี้', assignee: 'วิภา ศรีสุข', isNew: true },
    { id: 'a2', title: 'เบิกค่าเดินทาง', description: 'ธนากร ทองดี · ฿1,240', due: 'พรุ่งนี้', assignee: 'ธนากร ทองดี' },
    { id: 'a3', title: 'ปรับเวลาเข้างาน', description: 'นภา รุ่งเรือง · ศุกร์นี้ 10:00', due: 'ศุกร์นี้', assignee: 'นภา รุ่งเรือง' },
    { id: 'a4', title: 'ขอทำ OT วันเสาร์', description: 'สมชาย ใจดี · 3 ชั่วโมง', due: 'ศุกร์นี้', assignee: 'สมชาย ใจดี', isNew: true },
  ],
  notices: [
    {
      id: 'n1',
      title: 'ปรับปรุงระบบช่วงสุดสัปดาห์',
      summary: 'ระบบจะปิดปรับปรุงวันเสาร์ 22:00–02:00',
      badge: 'ประกาศ',
      caption: 'ฝ่ายเทคโนโลยี',
      mediaTitle: 'ปิดปรับปรุงระบบ',
      ctaLabel: 'อ่านประกาศ',
      tone: 'primary',
      date: day(-1),
      category: 'ระบบ',
      pinned: true,
      unread: true,
    },
    {
      id: 'n2',
      title: 'นโยบายลาพักร้อนปีใหม่',
      summary: 'ยื่นคำขอล่วงหน้าอย่างน้อย 5 วันทำการ',
      badge: 'นโยบาย',
      caption: 'ฝ่ายบุคคล',
      mediaTitle: 'ลาพักร้อน',
      ctaLabel: 'อ่านประกาศ',
      tone: 'amber',
      date: day(-3),
      category: 'บุคคล',
      unread: true,
    },
    {
      id: 'n3',
      title: 'อบรมความปลอดภัยข้อมูล',
      summary: 'ลงทะเบียนได้ถึงวันศุกร์นี้',
      badge: 'กิจกรรม',
      caption: 'ฝ่ายบุคคล',
      mediaTitle: 'อบรมความปลอดภัย',
      ctaLabel: 'อ่านประกาศ',
      tone: 'violet',
      date: day(-6),
      category: 'อบรม',
    },
    {
      id: 'n4',
      title: 'เปิดให้เบิกค่าเดินทางเดือนนี้',
      summary: 'ส่งใบเสร็จภายในวันที่ 28 ของเดือน',
      badge: 'ประกาศ',
      caption: 'ฝ่ายการเงิน',
      mediaTitle: 'เบิกค่าเดินทาง',
      ctaLabel: 'อ่านประกาศ',
      tone: 'teal',
      date: day(-8),
      category: 'การเงิน',
    },
  ],
  punches: [
    { id: 'p1', kind: 'out', at: hoursAgo(16) },
    { id: 'p2', kind: 'in', at: hoursAgo(25) },
    { id: 'p3', kind: 'out', at: hoursAgo(40) },
    { id: 'p4', kind: 'in', at: hoursAgo(49) },
    { id: 'p5', kind: 'out', at: hoursAgo(64) },
    { id: 'p6', kind: 'in', at: hoursAgo(73) },
  ],
  files: [
    { id: 'f1', name: 'คู่มือพนักงาน.pdf', kind: 'doc', path: ['บุคคล', 'คู่มือ'] },
    { id: 'f2', name: 'ตารางกะเดือนนี้.xlsx', kind: 'sheet', path: ['ปฏิบัติการ', 'ตารางงาน'] },
    { id: 'f3', name: 'สไลด์ปฐมนิเทศ.pptx', kind: 'slides', path: ['บุคคล', 'ปฐมนิเทศ'] },
    { id: 'f4', name: 'นโยบายความปลอดภัย.pdf', kind: 'doc', path: ['เทคโนโลยี', 'นโยบาย'] },
    { id: 'f5', name: 'แบบฟอร์มขอลา.pdf', kind: 'form', path: ['บุคคล', 'แบบฟอร์ม'] },
    { id: 'f6', name: 'บันทึกการประชุม.txt', kind: 'text', path: ['ทีมผลิตภัณฑ์', 'บันทึก'] },
  ],
  forms: [
    { id: 'm1', title: 'แบบประเมินทดลองงาน', due: 'ส่งภายในศุกร์นี้', assignee: 'วิภา ศรีสุข', glyph: 'form', tone: 'violet' },
    { id: 'm2', title: 'ใบเบิกค่าเดินทาง', due: 'ค้าง 2 วัน', assignee: 'ธนากร ทองดี', glyph: 'wallet', tone: 'amber' },
    { id: 'm3', title: 'แบบสำรวจความพึงพอใจ', due: 'เปิดถึงสิ้นเดือน', assignee: 'ฝ่ายบุคคล', glyph: 'task', tone: 'primary' },
  ],
  otLabels: ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'],
  otMetrics: [
    { id: 'ot', label: 'ชั่วโมง OT', values: [1.5, 0, 2, 1, 2, 0, 0] },
    { id: 'planned', label: 'ชั่วโมงที่ขอ', values: [2, 0, 2, 1.5, 2, 0, 0] },
  ],
  payRows: [
    { x: 'ค่าล่วงเวลา', current: 3200, previous: 2100 },
    { x: 'โบนัส', current: 5000, previous: 2500 },
    { x: 'เบี้ยเลี้ยง', current: 1800, previous: 1500 },
    { x: 'ค่ากะ', current: 2400, previous: 2000 },
  ],
  leaveToday: 1,
  banners: [
    {
      id: 'b1',
      title: 'ลงเวลาและตารางกะต้องดูได้ทันที',
      summary: 'โต๊ะทำงานรวมเวลาเข้าออก กะ และคำขอไว้ที่เดียว',
      badge: 'ประกาศ',
      caption: 'ฝ่ายบุคคล',
      mediaTitle: 'ลงเวลาแบบเรียลไทม์',
      ctaLabel: 'ดูรายละเอียด',
      tone: 'primary',
      date: day(0),
      meta: ['กะปกติ 08:00–17:00', 'ทีมผลิตภัณฑ์'],
    },
    {
      id: 'b2',
      title: 'อุปกรณ์ลงเวลาแบบใหม่',
      summary: 'รองรับสแกนใบหน้าและบัตร ในรอบทดลองเดือนนี้',
      badge: 'กิจกรรม',
      caption: 'ฝ่ายเทคโนโลยี',
      mediaTitle: 'ทดลองเครื่องลงเวลา',
      ctaLabel: 'ดูรายละเอียด',
      tone: 'teal',
      date: day(2),
      meta: ['ห้องประชุมชั้น 3', 'ถึงวันศุกร์'],
    },
  ],
  news: [
    {
      id: 'news-1',
      title: 'ใครที่กำลังลดน้ำหนัก ออกกำลังกายคุมอาหารแต่ยังไม่ลง',
      text: 'นัดคุยกับพยาบาลประจำสัปดาห์นี้ ลงชื่อได้ที่ฝ่ายบุคคล',
      meta: '2 ความเห็น',
      tone: 'amber',
    },
    {
      id: 'news-2',
      title: 'สายตาและการพักหน้าจอระหว่างวัน',
      text: 'พักสายตาทุก 20 นาที และตรวจสุขภาพประจำปีได้ถึงสิ้นเดือน',
      meta: 'อ่าน 4 นาที',
      tone: 'teal',
    },
  ],
  activity: {
    id: 'act-1',
    title: 'สิทธิส่วนลดกิจกรรมปีใหม่',
    text: 'ใช้สิทธิได้ 1,500 บาท 1,000 บาท และ 500 บาท ตามเงื่อนไขของทีม',
    meta: 'ถึง 31 ม.ค.',
    tone: 'violet',
  },
  timeFacts: [
    { id: 'in', labelKey: 'portalShiftIn', value: '08:02' },
    { id: 'hours', labelKey: 'portalShiftHours', value: '150:45' },
    { id: 'late', labelKey: 'portalShiftLate', value: '0:00' },
    { id: 'early', labelKey: 'portalShiftEarly', value: '0:00' },
    { id: 'ot', labelKey: 'portalShiftOt', value: '1:15' },
    { id: 'miss', labelKey: 'portalShiftMiss', value: '0' },
  ],
  shifts: weekdayShifts(TODAY),
};
