import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { AiDesignDialogComponent, AiFeedbackDialogComponent, AiShareDialogComponent } from '../../../shared/ui';

interface DialogCase {
  id: 'design' | 'feedback' | 'share';
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly DialogCase[] = [
  {
    id: 'design',
    title: 'ตัวสร้างดีไซน์ด้วย AI',
    description:
      'สองขั้นบน app-sf-stepper: ข้อมูลเบื้องต้น (ชื่อกับประเภทงาน) แล้วพรอมต์ AI (รูปอ้างอิงที่ไม่บังคับกับคำอธิบาย) กดไม่ครบกล่องสั่นและโฟกัสช่องที่ขาด ไฟล์ต้องเป็น JPG PNG หรือ SVG ไม่เกิน 5 MB สร้างแล้วเห็นสถานะกำลังสร้าง ตามด้วยภาพที่วาดในเครื่อง สร้างใหม่ ดาวน์โหลด SVG หรือใช้ดีไซน์นี้ได้',
    snippet: `<app-ai-design-dialog [(open)]="open" (generated)="onGenerated($event)" />`,
  },
  {
    id: 'feedback',
    title: 'ข้อเสนอแนะเพื่อปรับปรุง',
    description:
      'เลือกเหตุผลที่พบบ่อยด้วยช่องติ๊กและเขียนเพิ่มได้ ส่งได้เมื่อเลือกอย่างน้อยหนึ่งข้อหรือมีข้อความ ถ้าว่างกล่องสั่นและบอกว่าขาดอะไร เหมาะเปิดจากปุ่มไม่ชอบใต้คำตอบของแชต AI',
    snippet: `<app-ai-feedback-dialog [(open)]="open" (sent)="onSent($event)" />`,
  },
  {
    id: 'share',
    title: 'สร้างหน้าสาธารณะเพื่อแชร์',
    description:
      'เลือกแชร์เฉพาะพรอมต์กับคำตอบนี้หรือทั้งแชต สร้างลิงก์แล้วคัดลอกได้ เปลี่ยนตัวเลือกแล้วลิงก์เดิมถูกล้างเพื่อไม่ให้ที่อยู่ไม่ตรงกับที่แชร์ ปุ่มสร้างหน้าสาธารณะกดไม่ได้จนกว่าจะมีลิงก์ มีข้อความเตือนว่าใครมีลิงก์ก็เปิดดูได้',
    snippet: `<app-ai-share-dialog [(open)]="open" seed="chat-42" (created)="onCreated($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-ai-dialog-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, AiDesignDialogComponent, AiFeedbackDialogComponent, AiShareDialogComponent],
  template: `
    <div class="ui-stack ad-gallery">
      <p class="ui-lead">
        กล่องโต้ตอบ AI ใน <code>shared/ui/ai-dialog</code> มี 3 แบบ สร้างบน <code>app-modal</code> จึงมีโฟกัสวน กด Esc ปิดแล้วโฟกัสกลับปุ่มที่เปิด และเริ่มใหม่ทุกครั้งที่เปิด
        ทั้งหมดทำงานในเบราว์เซอร์ ไม่มีข้อมูลออกไปไหน หน้าที่ต่อบริการจริงรับผลจาก <code>generated</code> <code>sent</code> และ <code>created</code>
      </p>

      @for (c of cases; track c.id) {
        <section class="ad-case ui-panel" [attr.aria-labelledby]="'ad-' + c.id">
          <div class="ad-meta">
            <h3 class="ad-title" [id]="'ad-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>
          <div class="ad-actions">
            <app-sf-button content="เปิดตัวอย่าง" variant="primary" [stateMotion]="true" (clicked)="show(c.id)" />
          </div>
          <p class="ad-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="ad-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>

    <app-ai-design-dialog
      [open]="is('design')"
      (openChange)="setOpen('design', $event)"
      (generated)="done('design', 'ใช้ดีไซน์ ' + $event.name + (($event.imageName) ? ' (อ้างอิง ' + $event.imageName + ')' : ''))"
    />
    <app-ai-feedback-dialog
      [open]="is('feedback')"
      (openChange)="setOpen('feedback', $event)"
      (sent)="done('feedback', 'ส่งข้อเสนอแนะ ' + $event.reasons.length + ' เหตุผล' + ($event.other ? ' พร้อมข้อความ' : ''))"
    />
    <app-ai-share-dialog
      [open]="is('share')"
      seed="chat-42"
      (openChange)="setOpen('share', $event)"
      (created)="done('share', 'สร้างหน้าสาธารณะ ' + $event.url)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ad-gallery { --ui-gap: var(--space-4); }
    .ad-case { --panel-pad: var(--space-4); display: grid; gap: var(--space-2-5); min-width: 0; }
    .ad-meta { display: grid; gap: var(--space-0-5); }
    .ad-title { margin: 0; font-size: var(--text-lg); }
    .ad-actions { display: flex; }
    .ad-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
    .ad-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseAiDialogBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});
  private readonly openId = signal('');

  protected is(id: string): boolean {
    return this.openId() === id;
  }

  protected show(id: string): void {
    this.openId.set(id);
  }

  protected setOpen(id: string, open: boolean): void {
    if (open) this.openId.set(id);
    else if (this.openId() === id) this.openId.set('');
  }

  protected done(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
    this.notice.success(text);
  }
}
