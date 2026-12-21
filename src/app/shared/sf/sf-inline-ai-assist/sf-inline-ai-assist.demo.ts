import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SF_INLINE_AI_ASSIST_GAP, SfInlineAiAssistComponent, type SfInlineAiCommand } from './sf-inline-ai-assist';

const COMMANDS: readonly SfInlineAiCommand[] = [
  { id: 'summarize', label: 'สรุป', prompt: 'สรุปข้อความนี้' },
  { id: 'rewrite', label: 'ปรับสำนวน', prompt: 'ปรับสำนวนให้กระชับ' },
  { id: 'formal', label: 'ภาษาทางการ', prompt: 'เขียนใหม่เป็นภาษาทางการ' },
];

const SHORT_COMMANDS: readonly SfInlineAiCommand[] = [
  { id: 'summarize', label: 'สรุป', prompt: 'สรุปข้อความนี้' },
];

@Component({
  selector: 'app-sf-inline-ai-assist-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfInlineAiAssistComponent, CatalogVariants, CatalogVariant],
  template: `
    <div class="inline-demo">
      <p class="inline-demo__gap">{{ gap }}</p>
      <app-catalog-variants>
        <app-catalog-variant label="คำสั่งครบ">
          <p id="sf-inline-ai-target" class="inline-demo__target">
            ข้อความต้นฉบับ: สรุปรายงานประจำสัปดาห์ยังไม่ครบหัวข้อ
          </p>
          <app-sf-inline-ai-assist target="#sf-inline-ai-target" [commands]="commands" />
        </app-catalog-variant>
        <app-catalog-variant label="สรุปอย่างเดียว">
          <p id="sf-inline-ai-short" class="inline-demo__target">
            ข้อความสั้น: ตรวจถ้อยคำก่อนส่งสรุป
          </p>
          <app-sf-inline-ai-assist
            target="#sf-inline-ai-short"
            [commands]="shortCommands"
            placeholder="สั่งสรุป"
          />
        </app-catalog-variant>
      </app-catalog-variants>
    </div>
  `,
  styles: `
    .inline-demo { display: flex; flex-direction: column; gap: var(--space-2-5); max-width: 640px; }
    .inline-demo__gap { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .inline-demo__target {
      margin: 0; padding: var(--space-3); border-radius: var(--radius-md);
      border: 1px dashed var(--border-glass); background: var(--paper);
    }
  `,
})
export class SfInlineAiAssistDemo {
  protected readonly gap = SF_INLINE_AI_ASSIST_GAP;
  protected readonly commands = COMMANDS;
  protected readonly shortCommands = SHORT_COMMANDS;
}
