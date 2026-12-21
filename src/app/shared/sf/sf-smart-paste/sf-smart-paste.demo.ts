import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfAiMockService } from '../sf-ai-mock/sf-ai-mock';
import { SfSmartPasteComponent, type SfSmartPasteField, type SfSmartPasteOptions } from './sf-smart-paste';

const FIELDS: readonly SfSmartPasteField[] = [
  { name: 'name', label: 'ชื่อ', description: 'ชื่อ' },
  { name: 'email', label: 'อีเมล', description: 'อีเมล', type: 'email' },
  { name: 'phone', label: 'โทร', description: 'โทร', type: 'tel' },
  { name: 'note', label: 'บันทึก', description: 'บันทึก' },
];

const CLIPBOARD = 'ชื่อ: มาลา ศรีสุข\nอีเมล: mala@example.com\nโทร: 0812345678';

@Component({
  selector: 'app-sf-smart-paste-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSmartPasteComponent, CatalogVariants, CatalogVariant],
  template: `
    <div class="paste-demo">
      <label class="paste-demo__clip">
        <span>คลิปบอร์ดจำลอง</span>
        <textarea id="custom-clipboard" rows="4" [value]="clipboard()" (input)="onClip($event)"></textarea>
      </label>
      <p class="paste-demo__note">
        ปุ่มอยู่ในฟอร์มเดียวกับช่องด้านล่าง และส่งคำอธิบายจาก
        <code>data-smartpaste-description</code> เข้า <code>SfAiMockService.smartPasteHandler</code>
      </p>
      <app-catalog-variants>
        <app-catalog-variant label="หลัก">
          <app-sf-smart-paste
            [fields]="fields"
            [aiAssistHandler]="handler"
            content="วางอัจฉริยะ"
            [options]="options()"
          />
        </app-catalog-variant>
        <app-catalog-variant label="ไอคอนขวา · ไม่ใช่หลัก">
          <app-sf-smart-paste
            [fields]="fields"
            [aiAssistHandler]="handler"
            content="วางจากคลิป"
            iconCss="e-icons e-paste"
            iconPosition="Right"
            [isPrimary]="false"
          />
        </app-catalog-variant>
        <app-catalog-variant label="ปิดใช้">
          <app-sf-smart-paste
            [fields]="fields"
            [aiAssistHandler]="handler"
            content="วางอัจฉริยะ"
            [disabled]="true"
          />
        </app-catalog-variant>
      </app-catalog-variants>
    </div>
  `,
  styles: `
    .paste-demo { display: flex; flex-direction: column; gap: var(--space-3); max-width: 520px; }
    .paste-demo__clip { display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--text-sm); }
    .paste-demo__note { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    textarea {
      width: 100%; box-sizing: border-box; font: inherit; color: var(--ink);
      background: var(--surface); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-2-5);
    }
  `,
})
export class SfSmartPasteDemo {
  private readonly ai = inject(SfAiMockService);
  private readonly ctx = inject(CatalogDemoContext);

  protected readonly fields = FIELDS;
  protected readonly handler = this.ai.smartPasteHandler;
  protected readonly clipboard = signal(CLIPBOARD);
  protected readonly options = computed(() => this.ctx.options() as SfSmartPasteOptions);

  protected onClip(event: Event): void {
    this.clipboard.set((event.target as HTMLTextAreaElement).value);
  }
}
