import { Observable, concat, ignoreElements, timer } from 'rxjs';
import { prefersReducedMotion } from '../../motion/count-up';
import { SfAiMockService } from '../../sf/sf-ai-mock/sf-ai-mock';
import { revealCount } from '../faq/faq-model';
import type { ChatAssist, ChatChunk, ChatImage, ChatMessage, ChatSession } from './ai-chat-model';

/** Sample data for the showcase. Real pages pass their own messages and their own `assist`. */

const SECURITY_REPLY = [
  'นี่คือเว็บไซต์ที่ช่วยฝึกทักษะความปลอดภัยทางไซเบอร์ได้:',
  '- Cybrary: มีคอร์สทั้งฟรีและเสียเงินตั้งแต่พื้นฐานถึงขั้นสูง ครอบคลุมการทดสอบเจาะระบบและการวิเคราะห์ภัยคุกคาม',
  '- Hack The Box: แพลตฟอร์มให้ฝึกทดสอบเจาะระบบผ่านโจทย์และห้องทดลอง เรียนด้วยการลงมือทำ และมีชุมชนผู้ฝึกจำนวนมาก',
  '- Offensive Security: ผู้ออกใบรับรอง OSCP หลักสูตรครบถ้วนและเป็นที่ยอมรับในวงการ',
  'เริ่มจากคอร์สพื้นฐานก่อน แล้วค่อยลงห้องทดลองเมื่อมั่นใจ',
].join('\n');

const SUMMARY_REPLY = [
  'สรุปสั้นๆ ให้ดังนี้:',
  '- เรื่องหลักคือการปรับหน้าตั้งค่าให้ใช้ง่ายขึ้น',
  '- งานที่ค้างคือรูปหน้าปกกับถ้อยคำขอบเขต',
  '- ขั้นต่อไปคือนัดตรวจช่วงบ่ายและส่งต่อให้ผู้อนุมัติ',
].join('\n');

const IMAGE_REPLY = [
  'ในภาพเป็นห้องที่มีผนังเรียบสีเข้ม มีโปสเตอร์ในกรอบติดอยู่กลางผนัง ภายในเป็นภาพเส้นเรียบง่ายคล้ายแก้วกาแฟกับไอน้ำ',
  'ด้านขวามีหน้าต่างบานใหญ่ แสงธรรมชาติส่องเข้ามาทำให้ห้องดูอบอุ่น พื้นเป็นสีเรียบ ไม่มีเฟอร์นิเจอร์อื่นในภาพ',
].join('\n\n');

/** The reply as chunks that grow like typing. Instant when the person asked for less motion. */
export function pacedChunks(full: string, charsPerSecond = 160): Observable<ChatChunk> {
  return new Observable<ChatChunk>((subscriber) => {
    if (prefersReducedMotion()) {
      subscriber.next({ text: full, final: true });
      subscriber.complete();
      return;
    }
    const started = performance.now();
    const timerId = setInterval(() => {
      const count = revealCount(full.length, performance.now() - started, charsPerSecond);
      const final = count >= full.length;
      subscriber.next({ text: full.slice(0, count), final });
      if (final) {
        clearInterval(timerId);
        subscriber.complete();
      }
    }, 30);
    return () => clearInterval(timerId);
  });
}

function afterThinking(reply: Observable<ChatChunk>): Observable<ChatChunk> {
  return concat(timer(prefersReducedMotion() ? 0 : 700).pipe(ignoreElements()), reply);
}

/**
 * A stand-in for a real service. A picture gets a description, a few topics get a prepared answer, and anything else
 * gets the mock's echo. Nothing leaves the browser.
 */
export function createSampleAssist(ai: SfAiMockService): ChatAssist {
  return (prompt, image) => {
    if (image) return afterThinking(pacedChunks(IMAGE_REPLY));
    if (/เว็บไซต์|ความปลอดภัย|ไซเบอร์|hack|security|website/i.test(prompt)) return afterThinking(pacedChunks(SECURITY_REPLY));
    if (/สรุป|summary|summar/i.test(prompt)) return afterThinking(pacedChunks(SUMMARY_REPLY));
    return afterThinking(ai.stream(prompt));
  };
}

export const SAMPLE_CHAT_SUGGESTIONS: readonly string[] = [
  'แนะนำเว็บไซต์เรียนความปลอดภัยทางไซเบอร์',
  'สรุปสถานะงานสัปดาห์นี้',
  'ช่วยร่างข้อความทวงรูปหน้าปก',
];

const MINUTE = 60_000;
const ago = (minutes: number): string => new Date(Date.now() - minutes * MINUTE).toISOString();

/** An abstract room: a framed poster on a wall and a window. Colors are in the picture, not in styles. */
const ROOM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(205 80% 78%)"/><stop offset="1" stop-color="hsl(40 90% 85%)"/></linearGradient></defs><rect width="320" height="200" fill="hsl(255 25% 24%)"/><rect y="150" width="320" height="50" fill="hsl(255 20% 17%)"/><rect x="220" y="28" width="72" height="104" rx="4" fill="hsl(255 15% 90%)"/><rect x="226" y="34" width="60" height="92" fill="url(#sky)"/><path d="M256 34v92M226 80h60" stroke="hsl(255 15% 90%)" stroke-width="4"/><rect x="62" y="36" width="104" height="84" rx="3" fill="hsl(40 30% 88%)" stroke="hsl(30 40% 40%)" stroke-width="5"/><path d="M92 98h44l-4 12h-36z" fill="hsl(15 60% 45%)"/><path d="M100 90c-4-6 4-8 0-14M114 90c-4-6 4-8 0-14M128 90c-4-6 4-8 0-14" fill="none" stroke="hsl(255 15% 45%)" stroke-width="3" stroke-linecap="round"/></svg>`;

export const SAMPLE_IMAGE: ChatImage = {
  name: 'room-poster.svg',
  url: `data:image/svg+xml;utf8,${encodeURIComponent(ROOM_SVG)}`,
  alt: 'ภาพตัวอย่าง ห้องที่มีโปสเตอร์ในกรอบติดผนังและหน้าต่างด้านข้าง',
};

export function sampleBasicMessages(): ChatMessage[] {
  return [
    { id: 'b1', role: 'user', text: 'แนะนำ 3 เว็บไซต์สำหรับเรียนรู้ความปลอดภัยทางไซเบอร์', at: ago(6) },
    { id: 'b2', role: 'ai', text: SECURITY_REPLY, at: ago(5) },
  ];
}

export function sampleVisualMessages(): ChatMessage[] {
  return [
    { id: 'v1', role: 'user', text: 'ช่วยอธิบายภาพนี้หน่อย', at: ago(20), image: SAMPLE_IMAGE },
    { id: 'v2', role: 'ai', text: IMAGE_REPLY, at: ago(15) },
  ];
}

export function sampleChatSessions(): ChatSession[] {
  const day = 24 * 60;
  return [
    {
      id: 's1',
      title: 'เว็บไซต์เรียนความปลอดภัย',
      updatedAt: ago(5),
      messages: [
        { id: 's1a', role: 'user', text: 'แนะนำเว็บไซต์เรียนความปลอดภัยทางไซเบอร์', at: ago(6) },
        { id: 's1b', role: 'ai', text: SECURITY_REPLY, at: ago(5) },
      ],
    },
    {
      id: 's2',
      title: 'สรุปงานสัปดาห์นี้',
      updatedAt: ago(day + 30),
      messages: [
        { id: 's2a', role: 'user', text: 'สรุปสถานะงานสัปดาห์นี้', at: ago(day + 32) },
        { id: 's2b', role: 'ai', text: SUMMARY_REPLY, at: ago(day + 30) },
      ],
    },
    {
      id: 's3',
      title: 'อธิบายภาพห้อง',
      updatedAt: ago(day * 5),
      messages: [
        { id: 's3a', role: 'user', text: 'ช่วยอธิบายภาพนี้หน่อย', at: ago(day * 5 + 3), image: SAMPLE_IMAGE },
        { id: 's3b', role: 'ai', text: IMAGE_REPLY, at: ago(day * 5) },
      ],
    },
  ];
}
