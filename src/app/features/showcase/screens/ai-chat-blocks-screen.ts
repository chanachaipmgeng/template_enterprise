import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ChatBasicComponent,
  ChatHistoryComponent,
  ChatPanelComponent,
  ChatVisualComponent,
  type ChatActivity,
} from '../../../shared/ui';

interface ChatCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly ChatCase[] = [
  {
    id: 'basic',
    title: 'แชตพร้อมปุ่มจัดการคำตอบ',
    description: 'ข้อความของผู้ใช้มีแก้ไขและคัดลอก คำตอบมีชอบ ไม่ชอบ คัดลอก แชร์ และดาวน์โหลด ปุ่มโผล่เมื่อคำตอบพิมพ์เสร็จ ปุ่มชอบกับไม่ชอบเป็นปุ่มสลับที่เลือกได้ข้อเดียว คัดลอกแล้วไอคอนเป็นเครื่องหมายถูกชั่วครู่ แก้ไขข้อความแล้วถามใหม่ คำตอบหลังจากนั้นถูกตัดออก Enter ส่ง Shift+Enter ขึ้นบรรทัดใหม่ และปุ่มส่งกลายเป็นหยุดระหว่างตอบ',
    snippet: `<app-chat-basic [(messages)]="messages" [assist]="assist" (activity)="onActivity($event)" />`,
  },
  {
    id: 'visual',
    title: 'แชตแนบรูป เวลา และสร้างใหม่',
    description: 'แนบรูปไปกับข้อความได้ (รูปอยู่ในเบราว์เซอร์เท่านั้น) ทุกข้อความบอกว่าใครเขียนและเมื่อไร เหนือกล่องพิมพ์มีสร้างคำตอบใหม่กับดาวน์โหลดแชต สร้างใหม่ตัดคำตอบท้ายแล้วเขียนใหม่ ปุ่มจะกดไม่ได้ระหว่างที่กำลังตอบ',
    snippet: `<app-chat-visual [(messages)]="messages" [assist]="assist" />`,
  },
  {
    id: 'history',
    title: 'แชตพร้อมประวัติ',
    description: 'รายการแชตเก่าจัดกลุ่มวันนี้ เมื่อวาน และก่อนหน้านี้ แชตใหม่แสดงหัวข้อแนะนำเป็นปุ่ม ชื่อแชตมาจากข้อความแรก ลบแชตแล้วถามยืนยันก่อน เปิดแชตอื่นขณะกำลังตอบจะหยุดคำตอบนั้น จอแคบรายการพับไว้หลังปุ่มประวัติ',
    snippet: `<app-chat-history [(sessions)]="sessions" [assist]="assist" />`,
  },
  {
    id: 'panel',
    title: 'แผงผู้ช่วยมุมจอ',
    description: 'กดปุ่มมุมขวาล่างแล้วแผงเด้งขึ้น โฟกัสไปที่กล่องพิมพ์ กด Esc หรือปุ่มปิดแล้วแผงจางหายและโฟกัสกลับที่ปุ่ม ไม่ใช่กล่องโต้ตอบ หน้าด้านหลังยังใช้ได้ ตั้ง fixed เพื่อปักไว้มุมของหน้าต่างจริง',
    snippet: `<app-chat-panel [(open)]="open" [fixed]="true" [assist]="assist" />`,
  },
];

@Component({
  selector: 'app-showcase-ai-chat-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatBasicComponent, ChatVisualComponent, ChatHistoryComponent, ChatPanelComponent],
  template: `
    <div class="ui-stack ab-gallery">
      <p class="ui-lead">
        บล็อกแชต AI ใน <code>shared/ui/ai-chat</code> มี 4 แบบ ประกอบจาก <code>app-chat</code> (เธรด กล่องพิมพ์ และปุ่มจัดการข้อความ)
        รับ <code>assist</code> เป็นฟังก์ชันที่เขียนคำตอบทีละส่วน ในตัวอย่างใช้คำตอบจำลองในเครื่อง ไม่มีข้อมูลออกจากเบราว์เซอร์
      </p>

      @for (c of cases; track c.id) {
        <section class="ab-case" [attr.aria-labelledby]="'ab-' + c.id">
          <div class="ab-meta">
            <h3 class="ab-title" [id]="'ab-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="ab-demo" [class.ab-stage]="c.id === 'panel'">
            @defer (on viewport) {
              @switch (c.id) {
                @case ('basic') {
                  <app-chat-basic (activity)="onActivity('basic', $event)" />
                }
                @case ('visual') {
                  <app-chat-visual (activity)="onActivity('visual', $event)" />
                }
                @case ('history') {
                  <app-chat-history (activity)="onActivity('history', $event)" />
                }
                @case ('panel') {
                  <p class="ab-page">เนื้อหาของหน้าที่ใช้แผงนี้ แผงอยู่มุมขวาล่างของพื้นที่นี้</p>
                  <app-chat-panel (activity)="onActivity('panel', $event)" />
                }
              }
            } @placeholder {
              <div class="ab-hold"></div>
            }
          </div>

          <p class="ab-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="ab-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ab-gallery { --ui-gap: var(--space-6); }
    .ab-case { display: grid; gap: var(--space-2); min-width: 0; }
    .ab-meta { display: grid; gap: var(--space-0-5); }
    .ab-title { margin: 0; font-size: var(--text-lg); }
    .ab-demo { min-width: 0; }
    .ab-stage { display: grid; padding: var(--space-4); border: 1px dashed var(--line); border-radius: var(--radius-lg); }
    .ab-page { margin: 0; color: var(--muted); }
    .ab-hold { min-height: 320px; }
    .ab-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .ab-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseAiChatBlocksScreen {
  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});

  protected onActivity(id: string, event: ChatActivity): void {
    const text = event.detail ? `${event.type}: ${event.detail.slice(0, 60)}` : event.type;
    this.events.update((current) => ({ ...current, [id]: text }));
  }
}
