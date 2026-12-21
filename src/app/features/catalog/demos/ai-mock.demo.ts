import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { SfAiChatSettings, SfAiMockService } from '../../../shared/sf/sf-ai-mock/sf-ai-mock';
import { CatalogDemoContext } from '../catalog-demo.context';

const PASTE_SETTINGS: SfAiChatSettings = {
  messages: [
    {
      role: 'system',
      content: 'FIELD name^^^The ชื่อ\nFIELD email^^^The อีเมล\nFIELD phone^^^The โทร\nFIELD note^^^ of type text',
    },
    {
      role: 'user',
      content: 'USER_DATA:\nชื่อ: มาลา ศรีสุข\nอีเมล: mala@example.com\nโทร: 0812345678',
    },
  ],
};

const SUGGEST_SETTINGS: SfAiChatSettings = {
  messages: [
    { role: 'system', content: 'Suggest a short continuation.' },
    { role: 'user', content: 'USER_TEXT: สรุปรายงาน^^^' },
  ],
};

@Component({
  selector: 'app-catalog-ai-mock-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ai-mock">
      <p class="ai-mock__kicker">ออฟไลน์</p>
      <h2>ตัวจำลอง AI</h2>
      <p>ยังไม่มีตัวห่อใน shared/sf ปุ่มด้านล่างเรียก <code>SfAiMockService</code> ซึ่งตอบจากข้อความสำเร็จรูป</p>
      <label>
        <span>ข้อความทดลอง</span>
        <textarea rows="3" [value]="prompt()" (input)="onPrompt($event)"></textarea>
      </label>
      <button type="button" class="e-btn e-primary" (click)="run()">ขอคำตอบจำลอง</button>
      @if (output()) {
        <pre>{{ output() }}</pre>
      }
    </div>
  `,
  styles: `
    .ai-mock { display: flex; flex-direction: column; gap: var(--space-2); max-width: 640px; }
    .ai-mock__kicker { margin: 0; font-size: var(--text-sm); font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--amber); }
    h2, p { margin: 0; }
    p { color: var(--muted); }
    label { display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--text-sm); }
    textarea {
      width: 100%; box-sizing: border-box; font: inherit; color: var(--ink);
      background: var(--surface); border: 1px solid var(--border-glass); border-radius: var(--radius-md); padding: var(--space-2) var(--space-2-5);
    }
    pre {
      margin: 0; white-space: pre-wrap; padding: var(--space-2-5) var(--space-3); border-radius: var(--radius-md);
      background: var(--paper); color: var(--ink); font-size: var(--text-sm);
    }
  `,
})
export class AiMockCatalogDemo {
  private readonly ai = inject(SfAiMockService);
  private readonly ctx = inject(CatalogDemoContext);
  private readonly destroyRef = inject(DestroyRef);
  private streamSub: Subscription | null = null;

  protected readonly prompt = signal('ช่วยสรุปรายการนี้');
  protected readonly output = signal('');

  protected onPrompt(event: Event): void {
    this.prompt.set((event.target as HTMLTextAreaElement).value);
  }

  protected run(): void {
    this.streamSub?.unsubscribe();
    const id = this.ctx.entry()?.id;
    if (id === 'smart-paste') {
      void this.ai.smartPaste(PASTE_SETTINGS).then((text) => this.output.set(text));
      return;
    }
    if (id === 'smart-textarea') {
      void this.ai.smartSuggest(SUGGEST_SETTINGS).then((text) => this.output.set(text));
      return;
    }
    this.output.set('');
    this.streamSub = this.ai
      .stream(this.prompt())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((chunk) => this.output.set(chunk.text));
  }
}
