import { HOUR_MS, MINUTE_MS, isoAgo } from '../../../core/time';
import type { TeamWorkspace } from './team-workspace-model';

/** Sample desk for the team workspace screen. Times are relative to `now`. */
export function sampleTeamWorkspace(now = Date.now()): TeamWorkspace {
  return {
    org: {
      name: 'สำนักบริการองค์กร',
      summary: 'ดูแลคำขอ เอกสาร และงานบริการภายใน · กรุงเทพ · ใช้พื้นที่นี้ตั้งแต่ 14 ต.ค. 2025',
      plan: 'องค์กร',
      seatLimit: 12,
    },
    teams: [
      {
        id: 'ops',
        name: 'ปฏิบัติการ',
        summary: 'รับคำขอ ตรวจเอกสาร และปิดงานประจำวัน',
        leadId: 'p-thana',
        tone: 'primary',
        openWork: 7,
        load: 118,
        tasks: ['เปิดคำขออุปกรณ์', 'ตรวจชุดเอกสารเบิก', 'ปิดงานค้างสัปดาห์'],
      },
      {
        id: 'care',
        name: 'บริการลูกค้า',
        summary: 'ตอบคำถามภายในและติดตามเรื่องที่ค้าง',
        leadId: 'p-kan',
        tone: 'teal',
        openWork: 4,
        load: 54,
        tasks: ['ตอบคำถามสิทธิ์เข้าระบบ', 'ติดตามเรื่องส่งต่อ'],
      },
      {
        id: 'finance',
        name: 'การเงิน',
        summary: 'ตรวจใบเสร็จ คืนเงิน และสมุดรายวัน',
        leadId: 'p-wichai',
        tone: 'amber',
        openWork: 3,
        load: 31,
        tasks: ['ตรวจใบเสร็จเดินทาง', 'บันทึกคืนเงิน'],
      },
      {
        id: 'people',
        name: 'บุคคล',
        summary: 'รับพนักงานใหม่ สิทธิ์ และข้อมูลบุคคล',
        leadId: 'p-suda',
        tone: 'violet',
        openWork: 2,
        load: 22,
        tasks: ['เปิดสิทธิ์พนักงานใหม่', 'อัปเดตข้อมูลติดต่อ'],
      },
    ],
    people: [
      person('p-malee', 'มาลี วงศ์สุวรรณ', 'malee@org.example', 'ops', 'หัวหน้าสำนัก', 'owner', 'active', isoAgo(18, MINUTE_MS, now), true),
      person('p-thana', 'ธนา พงษ์ไพร', 'thana@org.example', 'ops', 'หัวหน้าทีมปฏิบัติการ', 'admin', 'active', isoAgo(41, MINUTE_MS, now)),
      person('p-piya', 'ปิยะ ศรีสุข', 'piya@org.example', 'ops', 'เจ้าหน้าที่ตรวจเอกสาร', 'editor', 'active', isoAgo(3, HOUR_MS, now)),
      person('p-kan', 'กานต์ ชูใจ', 'kan@org.example', 'care', 'หัวหน้าทีมบริการลูกค้า', 'editor', 'active', isoAgo(5, HOUR_MS, now)),
      person('p-napa', 'นภา จันทร์เพ็ญ', 'napa@org.example', 'care', 'เจ้าหน้าที่บริการ', 'viewer', 'active', isoAgo(26, HOUR_MS, now)),
      person('p-wichai', 'วิชัย ทองดี', 'wichai@org.example', 'finance', 'หัวหน้าทีมการเงิน', 'admin', 'active', isoAgo(2, HOUR_MS, now)),
      person('p-orathai', 'อรทัย มีสุข', 'orathai@org.example', 'finance', 'ผู้ตรวจบัญชีภายนอก', 'viewer', 'active', isoAgo(7, HOUR_MS, now)),
      person('p-suda', 'สุดา แสงทอง', 'suda@org.example', 'people', 'หัวหน้าทีมบุคคล', 'editor', 'active', isoAgo(1, HOUR_MS, now)),
      person('p-metha', 'เมธา รักษ์ดี', 'metha@org.example', 'people', 'เจ้าหน้าที่บุคคล', 'viewer', 'active', isoAgo(30, HOUR_MS, now)),
      person('p-hathai', 'หทัย บุญมี', 'hathai@org.example', 'care', 'เจ้าหน้าที่บริการ', 'editor', 'invited', null),
    ],
    changes: [
      change('c1', 'p-thana', 'ปิดคำขออุปกรณ์สำนักงาน', isoAgo(50, MINUTE_MS, now)),
      change('c2', 'p-piya', 'ส่งชุดเอกสารเบิกให้ตรวจ', isoAgo(2, HOUR_MS, now)),
      change('c3', 'p-kan', 'ตอบคำถามสิทธิ์เข้าระบบ', isoAgo(5, HOUR_MS, now)),
      change('c4', 'p-wichai', 'บันทึกคืนเงินค่าเดินทาง', isoAgo(22, HOUR_MS, now)),
      change('c5', 'p-malee', 'ปรับสิทธิ์ผู้ตรวจบัญชี', isoAgo(28, HOUR_MS, now)),
      change('c6', 'p-suda', 'เปิดสิทธิ์พนักงานใหม่', isoAgo(46, HOUR_MS, now)),
    ],
    heat: [
      [1, 3, 8, 11, 9, 7, 4],
      [2, 4, 9, 12, 10, 8, 3],
      [1, 5, 10, 13, 11, 8, 4],
      [2, 4, 9, 12, 12, 9, 5],
      [1, 3, 7, 10, 8, 6, 3],
      [0, 1, 2, 3, 2, 1, 1],
      [0, 0, 1, 2, 1, 1, 0],
    ],
  };
}

function person(
  id: string,
  name: string,
  email: string,
  teamId: string,
  title: string,
  role: TeamWorkspace['people'][number]['role'],
  status: TeamWorkspace['people'][number]['status'],
  lastSeen: string | null,
  you = false,
): TeamWorkspace['people'][number] {
  return { id, name, email, teamId, title, role, status, lastSeen, you };
}

function change(id: string, personId: string, text: string, at: string): TeamWorkspace['changes'][number] {
  return { id, personId, text, at };
}
