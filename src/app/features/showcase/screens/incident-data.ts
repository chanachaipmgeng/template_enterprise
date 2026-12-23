import { startOfDay } from '../../../shared/ui/date-model';
import { addDays, type Incident, type IncidentAlert, type IncidentOwner } from './incident-model';

export const INCIDENT_OWNERS: readonly IncidentOwner[] = [
  { id: 'kant', name: 'กานต์', title: 'หัวหน้าศูนย์ปฏิบัติการ' },
  { id: 'min', name: 'มิน', title: 'นักวิเคราะห์' },
  { id: 'natee', name: 'นที', title: 'ความปลอดภัยคลาวด์' },
  { id: 'fah', name: 'ฟ้า', title: 'ผู้ตอบเหตุ' },
  { id: 'pla', name: 'ปลา', title: 'วิศวกรตรวจจับ' },
];

function at(today: Date, dayOffset: number, hour: number, minute = 0): Date {
  const day = addDays(today, dayOffset);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
}

function notAfter(when: Date, now: Date): Date {
  return when.getTime() <= now.getTime() ? when : new Date(now.getTime() - 20 * 60 * 1000);
}

function alert(
  id: string,
  title: string,
  source: string,
  when: Date,
  status: IncidentAlert['status'],
): IncidentAlert {
  return { id, title, source, at: when, status };
}

/** Sample operations incidents. Times sit near today so the seven-day board stays current. */
export function sampleIncidents(now: Date = new Date()): Incident[] {
  const today = startOfDay(now);
  const rows: Incident[] = [
    {
      id: 'i547',
      code: 'INC-547',
      title: 'ถังเอกสารเปิดสาธารณะ',
      severity: 'high',
      status: 'resolved',
      ownerId: 'pla',
      openedAt: at(today, -6, 12, 45),
      startedAt: at(today, -6, 12, 45),
      updatedAt: at(today, -6, 13, 14),
      alerts: [
        alert('AL-4820', 'ที่เก็บเอกสารถูกเปิดสาธารณะ', 'คลังสินค้า', at(today, -5, 5, 1), 'resolved'),
        alert('AL-4797', 'ใช้กุญแจจากบัญชีบริการ', 'ประตูท่า', at(today, -6, 12, 45), 'suppressed'),
      ],
      notes: [{ text: 'ปิดการเข้าถึงสาธารณะและหมุนกุญแจแล้ว', author: 'ปลา', at: at(today, -6, 13, 14) }],
    },
    {
      id: 'i550',
      code: 'INC-550',
      title: 'ไฟล์ล่อแรนซัมบนเครื่องไฟล์',
      severity: 'critical',
      status: 'resolved',
      ownerId: 'fah',
      openedAt: at(today, -5, 9, 10),
      startedAt: at(today, -5, 9, 10),
      updatedAt: at(today, -5, 12, 27),
      alerts: [
        alert('AL-4901', 'ไฟล์ล่อถูกแตะ', 'เครื่องไฟล์-03', at(today, -5, 9, 10), 'resolved'),
        alert('AL-4904', 'โปรเซสเข้ารหัสผิดปกติ', 'เครื่องไฟล์-03', at(today, -5, 9, 18), 'resolved'),
      ],
      notes: [{ text: 'แยกเครื่องออกจากเครือข่ายแล้ว', author: 'ฟ้า', at: at(today, -5, 12, 27) }],
    },
    {
      id: 'i541',
      code: 'INC-541',
      title: 'ควบคุมพีแอลซีเครนผิดปกติ',
      severity: 'critical',
      status: 'containing',
      ownerId: 'fah',
      openedAt: at(today, -5, 4, 21),
      startedAt: at(today, -5, 4, 21),
      updatedAt: at(today, -5, 13, 52),
      alerts: [
        alert('AL-4895', 'เขียนค่าโมดบัสนอกหน้าต่างงาน', 'พีแอลซีเครน', at(today, -2, 19, 59), 'assigned'),
        alert('AL-4931', 'เขียนเฟิร์มแวร์นอกเวลา', 'ฮับห้องเย็น', at(today, -1, 8, 10), 'new'),
        alert('AL-4821', 'เครื่องวิศวกรบนเครือข่ายโรงงาน', 'พีแอลซีเครน', at(today, -5, 4, 21), 'assigned'),
      ],
      notes: [{ text: 'แยกโฮสต์แรกแล้ว กำลังหาแฮชเดียวกันที่อื่น', author: 'ฟ้า', at: at(today, -5, 13, 52) }],
    },
    {
      id: 'i546',
      code: 'INC-546',
      title: 'ยืนยันตัวตนซ้ำบนบัญชีผู้ดูแล',
      severity: 'high',
      status: 'containing',
      ownerId: 'natee',
      openedAt: at(today, -5, 16, 2),
      startedAt: at(today, -5, 16, 2),
      updatedAt: at(today, -5, 17, 28),
      alerts: [
        alert('AL-4910', 'คำขอยืนยันตัวตนถี่ผิดปกติ', 'บัญชีผู้ดูแล', at(today, -5, 16, 2), 'assigned'),
        alert('AL-4912', 'เข้าสู่ระบบจากเครื่องใหม่', 'บัญชีผู้ดูแล', at(today, -5, 16, 40), 'assigned'),
      ],
      notes: [{ text: 'ระงับบัญชีชั่วคราวและบังคับลงทะเบียนใหม่', author: 'นที', at: at(today, -5, 17, 28) }],
    },
    {
      id: 'i543',
      code: 'INC-543',
      title: 'ใช้กุญแจหลักจากเครือข่ายใหม่',
      severity: 'critical',
      status: 'triage',
      ownerId: 'pla',
      openedAt: at(today, -3, 11, 4),
      startedAt: at(today, -3, 11, 4),
      updatedAt: at(today, -3, 12, 10),
      alerts: [
        alert('AL-4943', 'กุญแจหลักถูกใช้จากเครือข่ายใหม่', 'บริการท่า', at(today, -3, 11, 4), 'assigned'),
        alert('AL-4948', 'สร้างโทเคนเพิ่มหลังเข้าสู่ระบบ', 'บริการท่า', at(today, -3, 11, 22), 'new'),
      ],
      notes: [],
    },
    {
      id: 'i545',
      code: 'INC-545',
      title: 'ใบแจ้งหนี้จากโดเมนเลียนแบบ',
      severity: 'medium',
      status: 'new',
      ownerId: null,
      openedAt: at(today, -2, 16, 17),
      startedAt: at(today, -2, 16, 17),
      updatedAt: at(today, -2, 16, 17),
      alerts: [
        alert('AL-4950', 'โดเมนคล้ายคลังส่งใบแจ้งหนี้', 'เกตเวย์เมล', at(today, -2, 16, 17), 'new'),
        alert('AL-4951', 'ลิงก์ในจดหมายชี้หน้าเข้าสู่ระบบปลอม', 'เกตเวย์เมล', at(today, -2, 16, 20), 'new'),
      ],
      notes: [],
    },
    {
      id: 'i551',
      code: 'INC-551',
      title: 'คนตามเข้าประตู 3',
      severity: 'low',
      status: 'resolved',
      ownerId: 'min',
      openedAt: at(today, -4, 1, 11),
      startedAt: at(today, -4, 1, 11),
      updatedAt: at(today, -4, 8, 40),
      alerts: [alert('AL-4888', 'ประตูเปิดโดยไม่มีการ์ดใบที่สอง', 'เครื่องอ่านบัตร', at(today, -4, 1, 11), 'resolved')],
      notes: [{ text: 'ตรวจกล้องแล้ว เป็นพนักงานที่ลืมบัตร', author: 'มิน', at: at(today, -4, 8, 40) }],
    },
    {
      id: 'i549',
      code: 'INC-549',
      title: 'ไดรเวอร์ไม่ลงนามบนเครื่องวิศวกร',
      severity: 'medium',
      status: 'new',
      ownerId: null,
      openedAt: at(today, -1, 19, 8),
      startedAt: at(today, -1, 19, 8),
      updatedAt: at(today, -1, 19, 8),
      alerts: [
        alert('AL-4960', 'ติดตั้งไดรเวอร์ไม่ลงนาม', 'เครื่องวิศวกร-02', at(today, -1, 19, 8), 'new'),
        alert('AL-4961', 'บริการใหม่เริ่มหลังติดตั้ง', 'เครื่องวิศวกร-02', at(today, -1, 19, 12), 'new'),
      ],
      notes: [],
    },
    {
      id: 'i553',
      code: 'INC-553',
      title: 'เข้าวีพีเอ็นจากภูมิภาคที่ห้าม',
      severity: 'low',
      status: 'new',
      ownerId: null,
      openedAt: at(today, 0, 7, 31),
      startedAt: at(today, 0, 7, 31),
      updatedAt: at(today, 0, 7, 31),
      alerts: [alert('AL-4970', 'เข้าวีพีเอ็นจากภูมิภาคที่ห้าม', 'เกตเวย์วีพีเอ็น', at(today, 0, 7, 31), 'new')],
      notes: [],
    },
    {
      id: 'i542',
      code: 'INC-542',
      title: 'ฟิชชิงรหัสทีมบัญชี',
      severity: 'high',
      status: 'triage',
      ownerId: 'min',
      openedAt: at(today, -1, 22, 10),
      startedAt: at(today, -1, 22, 10),
      updatedAt: at(today, -1, 23, 45),
      alerts: [
        alert('AL-4922', 'หน้าเข้าสู่ระบบปลอมถูกเปิด', 'เกตเวย์เมล', at(today, -1, 22, 10), 'assigned'),
        alert('AL-4924', 'รหัสผ่านถูกส่งจากเครื่องบัญชี', 'เครื่องบัญชี', at(today, -1, 22, 18), 'assigned'),
      ],
      notes: [],
    },
    {
      id: 'i554',
      code: 'INC-554',
      title: 'อัปโหลดใหญ่จากเครื่องตรวจคุณภาพ',
      severity: 'high',
      status: 'resolved',
      ownerId: 'natee',
      openedAt: at(today, -1, 2, 5),
      startedAt: at(today, -1, 2, 5),
      updatedAt: at(today, -1, 2, 23),
      alerts: [alert('AL-4966', 'อัปโหลดออกนอกองค์กรปริมาณมาก', 'เครื่องตรวจคุณภาพ', at(today, -1, 2, 5), 'resolved')],
      notes: [{ text: 'เป็นการส่งรายงานตามรอบ ไม่พบข้อมูลรั่ว', author: 'นที', at: at(today, -1, 2, 23) }],
    },
    {
      id: 'i548',
      code: 'INC-548',
      title: 'สัญญาณบีคอนจากเครื่องศุลกากร',
      severity: 'medium',
      status: 'triage',
      ownerId: 'fah',
      openedAt: at(today, -1, 5, 12),
      startedAt: at(today, -1, 5, 12),
      updatedAt: at(today, -1, 5, 12),
      alerts: [alert('AL-4938', 'เชื่อมต่อออกเป็นจังหวะซ้ำ', 'เครื่องศุลกากร-07', at(today, -1, 5, 12), 'assigned')],
      notes: [],
    },
    {
      id: 'i544',
      code: 'INC-544',
      title: 'คีออสก์ประตูสแกนเครือข่ายลาน',
      severity: 'high',
      status: 'new',
      ownerId: null,
      openedAt: at(today, -1, 17, 53),
      startedAt: at(today, -1, 17, 53),
      updatedAt: at(today, -1, 17, 53),
      alerts: [
        alert('AL-4940', 'สแกนพอร์ตจากคีออสก์', 'คีออสก์ประตู', at(today, -1, 17, 53), 'new'),
        alert('AL-4941', 'พยายามเชื่อมต่ออุปกรณ์ลาน', 'คีออสก์ประตู', at(today, -1, 18, 2), 'new'),
      ],
      notes: [],
    },
    {
      id: 'i552',
      code: 'INC-552',
      title: 'พ่นรหัสผ่านใส่ระบบลงชื่อ',
      severity: 'medium',
      status: 'containing',
      ownerId: 'min',
      openedAt: at(today, 0, 6, 15),
      startedAt: at(today, 0, 6, 15),
      updatedAt: at(today, 0, 8, 5),
      alerts: [
        alert('AL-4974', 'ลองรหัสผ่านซ้ำหลายบัญชี', 'ระบบลงชื่อ', at(today, 0, 6, 15), 'assigned'),
        alert('AL-4975', 'ล็อกบัญชีหลังลองผิด', 'ระบบลงชื่อ', at(today, 0, 6, 40), 'assigned'),
      ],
      notes: [{ text: 'บล็อกต้นทางและบังคับเปลี่ยนรหัสบัญชีที่โดน', author: 'มิน', at: at(today, 0, 8, 5) }],
    },
  ];
  return rows.map((row) => ({
    ...row,
    openedAt: notAfter(row.openedAt, now),
    startedAt: notAfter(row.startedAt, now),
    updatedAt: notAfter(row.updatedAt, now),
    alerts: row.alerts.map((item) => ({ ...item, at: notAfter(item.at, now) })),
    notes: row.notes.map((note) => ({ ...note, at: notAfter(note.at, now) })),
  }));
}
