import { HOUR_MS, isoAgo } from '../../../core/time';
import type { EmailMessage } from './email-model';

/** Sample data for the showcase. Real pages pass their own sender addresses and messages. */
export interface EmailSender {
  /** The address. It is the value the form keeps. */
  id: string;
  text: string;
}

export const EMAIL_SENDERS: readonly EmailSender[] = [
  { id: 'somchai@company.co.th', text: 'สมชาย ใจดี <somchai@company.co.th>' },
  { id: 'support@company.co.th', text: 'ทีมช่วยเหลือ <support@company.co.th>' },
  { id: 'billing@company.co.th', text: 'การเงิน <billing@company.co.th>' },
];

const ago = (hours: number): string => isoAgo(hours, HOUR_MS);

export function sampleEmails(): EmailMessage[] {
  return [
    {
      id: 'm1',
      folder: 'inbox',
      fromName: 'นภา ศรีสุข',
      fromEmail: 'napa@client.example',
      to: ['somchai@company.co.th'],
      subject: 'โอนเงินในแอปธนาคารออนไลน์ไม่ได้',
      body: [
        'สวัสดีค่ะ ดิฉันมีปัญหาทำธุรกรรมในแอปธนาคารออนไลน์ แอปค้างที่หน้ายืนยันทุกครั้งที่พยายามโอนเงิน',
        'ช่วยตรวจสอบให้โดยเร็วที่สุดได้ไหมคะ หากต้องการรายละเอียดเพิ่มเติม แจ้งได้เลยค่ะ',
        'ขอบคุณค่ะ นภา',
      ],
      at: ago(2),
      unread: true,
      starred: true,
      attachments: [{ id: 'a1', name: 'screenshot-confirm.png', size: 482_000 }],
    },
    {
      id: 'm2',
      folder: 'inbox',
      fromName: 'วิภา รักงาน',
      fromEmail: 'wipa@company.co.th',
      to: ['somchai@company.co.th', 'team@company.co.th'],
      subject: 'ประชุมทบทวนไตรมาสวันพฤหัสบดี',
      body: [
        'ทีมคะ ขอเลื่อนประชุมทบทวนไตรมาสเป็นวันพฤหัสบดี 14:00 น. ที่ห้องประชุมใหญ่',
        'กรุณาส่งตัวเลขของแต่ละฝ่ายให้ภายในวันพุธ เพื่อรวมเป็นสไลด์เดียว',
      ],
      at: ago(7),
      unread: true,
      starred: false,
      attachments: [],
    },
    {
      id: 'm3',
      folder: 'inbox',
      fromName: 'ปกรณ์ แก้วมณี',
      fromEmail: 'pakorn@partner.example',
      to: ['somchai@company.co.th'],
      subject: 'ใบเสนอราคาโครงการเว็บไซต์ใหม่',
      body: [
        'เรียนคุณสมชาย แนบใบเสนอราคาและขอบเขตงานมาให้พิจารณาครับ',
        'ราคานี้มีผลถึงสิ้นเดือน หากต้องการปรับขอบเขต แจ้งได้ครับ',
      ],
      at: ago(26),
      unread: false,
      starred: false,
      attachments: [
        { id: 'a2', name: 'quotation-2027.pdf', size: 1_240_000 },
        { id: 'a3', name: 'scope-of-work.docx', size: 86_000 },
      ],
    },
    {
      id: 'm4',
      folder: 'inbox',
      fromName: 'ธนา วงศ์สกุล',
      fromEmail: 'thana@company.co.th',
      to: ['somchai@company.co.th'],
      subject: 'สรุปผลทดสอบระบบรอบล่าสุด',
      body: ['ผลทดสอบรอบนี้ผ่านทั้งหมด 142 จาก 144 กรณี เหลือสองกรณีเกี่ยวกับการส่งออก CSV ภาษาไทยที่กำลังแก้อยู่'],
      at: ago(52),
      unread: false,
      starred: true,
      attachments: [],
    },
    {
      id: 'm5',
      folder: 'inbox',
      fromName: 'ลลิดา สุขสันต์',
      fromEmail: 'lalida@company.co.th',
      to: ['somchai@company.co.th'],
      subject: 'ขอบคุณสำหรับการอบรมเมื่อวาน',
      body: ['ขอบคุณที่สละเวลามาอบรมทีมขายเมื่อวานค่ะ ทุกคนได้ใช้ตัวอย่างจริงไปปรับงานแล้ว'],
      at: ago(120),
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'm6',
      folder: 'sent',
      fromName: 'สมชาย ใจดี',
      fromEmail: 'somchai@company.co.th',
      to: ['napa@client.example'],
      subject: 'Re: ขอใบกำกับภาษีย้อนหลัง',
      body: ['ส่งใบกำกับภาษีย้อนหลังสามเดือนแนบมาแล้วครับ หากต้องการเพิ่ม แจ้งได้เลย'],
      at: ago(30),
      unread: false,
      starred: false,
      attachments: [{ id: 'a4', name: 'tax-invoices.zip', size: 2_100_000 }],
    },
    {
      id: 'm7',
      folder: 'drafts',
      fromName: 'สมชาย ใจดี',
      fromEmail: 'somchai@company.co.th',
      to: ['team@company.co.th'],
      subject: 'แผนงานเดือนหน้า (ร่าง)',
      body: ['ร่างแผนงาน: 1) ปรับหน้าตั้งค่า 2) เพิ่มรายงานรายสัปดาห์ 3) เก็บคำติชมผู้ใช้'],
      at: ago(10),
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'm8',
      folder: 'trash',
      fromName: 'ข่าวสารการตลาด',
      fromEmail: 'news@promo.example',
      to: ['somchai@company.co.th'],
      subject: 'โปรโมชันสิ้นปี ลดสูงสุด 70%',
      body: ['ข้อเสนอพิเศษเฉพาะสมาชิก สิ้นสุดคืนนี้'],
      at: ago(200),
      unread: false,
      starred: false,
      attachments: [],
    },
  ];
}
