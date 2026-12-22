import type { PromptCardItem } from './ai-prompt-card-model';

/** Sample data for the showcase. Real pages pass their own prompts. */

/** What the AI should make: one card per kind of content. */
export const PROMPT_TOPICS: readonly PromptCardItem[] = [
  { id: 'image', title: 'สร้างภาพ', text: 'วาดภาพจากคำบรรยาย', glyph: 'image', tone: 'coral' },
  { id: 'video', title: 'สร้างวิดีโอ', text: 'ทำคลิปสั้นจากบทหรือภาพนิ่ง', glyph: 'video', tone: 'primary' },
  { id: 'audio', title: 'สร้างเสียง', text: 'เสียงบรรยายหรือดนตรีประกอบ', glyph: 'audio', tone: 'cyan' },
  { id: 'code', title: 'สร้างโค้ด', text: 'เขียนและอธิบายโค้ดตัวอย่าง', glyph: 'code', tone: 'good' },
];

/** Saved prompts with a bookmark and how often each was used. */
export const PROMPT_SAVED: readonly PromptCardItem[] = [
  {
    id: 'terminal',
    title: 'เทอร์มินัล Linux',
    text: 'ช่วยทำตัวเป็นเทอร์มินัล Linux ฉันจะพิมพ์คำสั่ง แล้วคุณตอบด้วยสิ่งที่เทอร์มินัลควรแสดง ตอบเฉพาะผลลัพธ์ในกล่องโค้ดเดียว ไม่ต้องอธิบายเพิ่ม',
    glyph: 'code',
    uses: 23,
    saved: true,
  },
  {
    id: 'travel',
    title: 'ไกด์ท่องเที่ยว',
    text: 'ช่วยทำตัวเป็นไกด์ท่องเที่ยว ฉันจะบอกตำแหน่งที่อยู่ แล้วคุณแนะนำสถานที่น่าไปในละแวกนั้น พร้อมอาหารท้องถิ่นที่ควรลองและประสบการณ์วัฒนธรรมที่น่าสนใจ',
    glyph: 'compass',
    uses: 10,
    saved: true,
  },
  {
    id: 'educator',
    title: 'ผู้สร้างเนื้อหาการศึกษา',
    text: 'ช่วยทำตัวเป็นผู้สร้างเนื้อหาการศึกษา เขียนเนื้อหาที่น่าสนใจและให้ความรู้ในหัวข้อที่กำหนด ให้เหมาะกับกลุ่มผู้อ่าน เช่น นักเรียน ผู้ทำงาน หรือคนทั่วไป',
    glyph: 'book',
    uses: 0,
  },
  {
    id: 'pronounce',
    title: 'ผู้ช่วยออกเสียงภาษาอังกฤษ',
    text: 'ช่วยทำตัวเป็นผู้ช่วยออกเสียงภาษาอังกฤษสำหรับคนไทย ฉันจะพิมพ์วลี แล้วคุณเขียนคำอ่านเป็นอักษรไทยพร้อมคำอธิบายวิธีออกเสียงให้ชัดเจน',
    glyph: 'audio',
    uses: 0,
  },
];

/** Short prompts, one line of description each. */
export const PROMPT_COMPACT: readonly PromptCardItem[] = [
  {
    id: 'screenwriter',
    title: 'นักเขียนบท',
    text: 'ช่วยทำตัวเป็นนักเขียนบท พัฒนาบทภาพยนตร์หรือซีรีส์ที่น่าติดตามจากธีม ตัวละคร และโครงเรื่องที่ฉันให้',
    glyph: 'edit',
    tone: 'violet',
  },
  {
    id: 'debater',
    title: 'นักโต้วาที',
    text: 'ช่วยทำตัวเป็นนักโต้วาที ฉันให้หัวข้อ แล้วคุณเสนอข้อโต้แย้งทั้งสองฝั่งพร้อมเหตุผลและข้อโต้กลับ',
    glyph: 'edit',
    tone: 'amber',
  },
  {
    id: 'security',
    title: 'ผู้เชี่ยวชาญความปลอดภัยไซเบอร์',
    text: 'ช่วยทำตัวเป็นผู้เชี่ยวชาญความปลอดภัยไซเบอร์ ฉันอธิบายสถานการณ์ แล้วคุณแนะนำวิธีป้องกันระบบ หาช่องโหว่ และรับมือภัยคุกคาม',
    glyph: 'edit',
    tone: 'teal',
  },
];

/** Prompts that show a cover. Covers are drawn from a tone and an icon, never a remote picture. */
export const PROMPT_VISUAL: readonly PromptCardItem[] = [
  {
    id: 'midjourney',
    title: 'Midjourney',
    text: 'นักรบผู้โกรธเกรี้ยว ชุดเกราะดุจสัตว์ประหลาด เกราะที่มีชีวิต พลังงานโกลาหล ดวงตาเรืองแสง แสงแบบภาพยนตร์ ละเอียดสูง สไตล์คอนเซ็ปต์อาร์ต',
    glyph: 'shield',
    tone: 'violet',
  },
  {
    id: 'dalle',
    title: 'DALL-E',
    text: 'ภาพถ่ายปลาเอเลี่ยนน่ารักสุดๆ ว่ายในน้ำตื้น ลำตัวสีชมพูอ่อน มีแขนขาคล้ายดาวทะเล และสีหน้าอยากรู้อยากเห็น',
    glyph: 'sparkle',
    tone: 'coral',
  },
];
