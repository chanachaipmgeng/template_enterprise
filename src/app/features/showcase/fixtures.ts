import { SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SfGanttTask } from '../../shared/sf/sf-gantt/sf-gantt';
import { SfKanbanCard, SfKanbanColumn } from '../../shared/sf/sf-kanban/sf-kanban';
import { SfScheduleEvent } from '../../shared/sf/sf-schedule/sf-schedule';
import { SfStepperStep } from '../../shared/sf/sf-stepper/sf-stepper';
import { ProfileCardBadge, ProfileCardStat } from '../../shared/ui/profile-card/profile-card';

export interface ShowcasePerson {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  team: string;
  avatarUrl?: string;
  badges: ProfileCardBadge[];
  stats: ProfileCardStat[];
  index: number;
  indexLabel: string;
}

export const PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0f766e"/><text x="32" y="42" text-anchor="middle" font-size="26" fill="#ffffff" font-family="sans-serif">ม</text></svg>',
)}`;

export const SHOWCASE_PEOPLE: ShowcasePerson[] = [
  {
    id: 'p-mala',
    name: 'มาลา ศรีสุข',
    title: 'มาลา ศรีสุข',
    subtitle: 'ออกแบบระบบ',
    team: 'แพลตฟอร์ม',
    avatarUrl: PORTRAIT,
    badges: [{ label: 'ประจำ', tone: 'success' }],
    stats: [
      { label: 'งาน', value: '12' },
      { label: 'ปิด', value: '9' },
    ],
    index: 86,
    indexLabel: '86',
  },
  {
    id: 'p-kan',
    name: 'กันต์ พงษ์ไทย',
    title: 'กันต์ พงษ์ไทย',
    subtitle: 'ประสานงาน',
    team: 'ปฏิบัติการ',
    badges: [{ label: 'ทดลอง', tone: 'warning' }],
    stats: [
      { label: 'งาน', value: '7' },
      { label: 'ปิด', value: '4' },
    ],
    index: 64,
    indexLabel: '64',
  },
  {
    id: 'p-orn',
    name: 'อร ทิพย์',
    title: 'อร ทิพย์',
    subtitle: 'ตรวจเอกสาร',
    team: 'เอกสาร',
    badges: [{ label: 'ประจำ', tone: 'info' }],
    stats: [
      { label: 'งาน', value: '5' },
      { label: 'ปิด', value: '2' },
    ],
    index: 48,
    indexLabel: '48',
  },
];

export const KANBAN_COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ' },
  { key: 'doing', header: 'กำลังทำ' },
  { key: 'done', header: 'เสร็จ' },
];

export const KANBAN_CARDS: SfKanbanCard[] = [
  { id: 'K-1', title: 'K-1', status: 'todo', summary: 'ร่างขอบเขตงาน', tags: 'เอกสาร' },
  { id: 'K-2', title: 'K-2', status: 'doing', summary: 'ตรวจแบบฟอร์ม', tags: 'ฟอร์ม' },
  { id: 'K-3', title: 'K-3', status: 'done', summary: 'สรุปรายงานประจำสัปดาห์', tags: 'รายงาน' },
  { id: 'K-4', title: 'K-4', status: 'todo', summary: 'จัดลำดับงานไตรมาส', tags: 'วางแผน' },
  { id: 'K-5', title: 'K-5', status: 'doing', summary: 'เทียบรายการซ้ำ', tags: 'ข้อมูล' },
];

export const SCHEDULE_EVENTS: SfScheduleEvent[] = [
  { Id: 1, Subject: 'ประชุมเช้า', StartTime: new Date(2026, 11, 11, 9, 0), EndTime: new Date(2026, 11, 11, 10, 30) },
  { Id: 2, Subject: 'ตรวจเอกสาร', StartTime: new Date(2026, 11, 11, 13, 0), EndTime: new Date(2026, 11, 11, 15, 0) },
  { Id: 3, Subject: 'สรุปสัปดาห์', StartTime: new Date(2026, 11, 12, 11, 0), EndTime: new Date(2026, 11, 12, 12, 0) },
  { Id: 4, Subject: 'วางแผนสัปดาห์ถัดไป', StartTime: new Date(2026, 11, 14, 9, 30), EndTime: new Date(2026, 11, 14, 11, 0) },
];

export const BOARD_ITEMS = [
  { id: 'r1', title: 'ร่างขอบเขต', owner: 'มาลา', note: 'รอตรวจถ้อยคำ' },
  { id: 'r2', title: 'แบบฟอร์มขอใช้', owner: 'กันต์', note: 'เพิ่มช่องวันที่' },
  { id: 'r3', title: 'รายงานประจำสัปดาห์', owner: 'อร', note: 'สรุปตัวเลข' },
] as const;

export const WIZARD_STEPS: SfStepperStep[] = [
  { label: 'ข้อมูล', iconCss: 'e-icons e-edit', text: '1' },
  { label: 'ตรวจทาน', iconCss: 'e-icons e-description', text: '2' },
  { label: 'ยืนยัน', iconCss: 'e-icons e-check', text: '3' },
];

export const GANTT_TASKS: SfGanttTask[] = [
  {
    id: 1,
    name: 'เปิดตัวระบบ',
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 19),
    progress: 42,
    children: [
      { id: 2, name: 'เก็บความต้องการ', start: new Date(2026, 11, 8), duration: 3, progress: 100 },
      { id: 3, name: 'ออกแบบหน้าจอ', start: new Date(2026, 11, 11), duration: 4, progress: 45, predecessor: '2FS' },
      { id: 4, name: 'ตรวจรับ', start: new Date(2026, 11, 17), duration: 2, progress: 10, predecessor: '3FS' },
    ],
  },
  { id: 5, name: 'เอกสารประกอบ', start: new Date(2026, 11, 15), duration: 3, progress: 20 },
];

export const AREA_SERIES: SfChartSeriesConfig[] = [
  {
    type: 'Area',
    dataSource: [
      { x: 'จ.', y: 12, z: 8 },
      { x: 'อ.', y: 18, z: 11 },
      { x: 'พ.', y: 15, z: 14 },
      { x: 'พฤ.', y: 22, z: 16 },
      { x: 'ศ.', y: 19, z: 18 },
    ],
    xName: 'x',
    yName: 'y',
    name: 'เข้าชม',
    fill: '#3154cc',
  },
  {
    type: 'Line',
    dataSource: [
      { x: 'จ.', y: 12, z: 8 },
      { x: 'อ.', y: 18, z: 11 },
      { x: 'พ.', y: 15, z: 14 },
      { x: 'พฤ.', y: 22, z: 16 },
      { x: 'ศ.', y: 19, z: 18 },
    ],
    xName: 'x',
    yName: 'z',
    name: 'สำเร็จ',
    fill: '#0d9488',
  },
];

export const GRID_ROWS = [
  { id: 'A-1', title: 'ร่างขอบเขต', status: 'ร่าง', progress: 20, owner: 'มาลา' },
  { id: 'A-2', title: 'ตรวจแบบฟอร์ม', status: 'กำลังทำ', progress: 55, owner: 'กันต์' },
  { id: 'A-3', title: 'สรุปรายสัปดาห์', status: 'รอตรวจ', progress: 80, owner: 'อร' },
  { id: 'A-4', title: 'เทียบรายการซ้ำ', status: 'เสร็จ', progress: 100, owner: 'มาลา' },
];

export const SAMPLE_ISO = '2026-12-11T09:30:00';
