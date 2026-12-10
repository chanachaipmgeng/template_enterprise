import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfBadgeComponent, type SfBadgeOptions, type SfBadgeTone } from './sf-badge';

const TONES: readonly { tone: SfBadgeTone; text: string }[] = [
  { tone: 'info', text: 'ข้อมูล' },
  { tone: 'success', text: 'เสร็จ' },
  { tone: 'warning', text: 'รอตรวจ' },
  { tone: 'danger', text: 'ระงับ' },
  { tone: 'primary', text: 'กำลังทำ' },
];

@Component({
  selector: 'app-catalog-badge-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBadgeComponent],
  template: `
    <div class="stack">
      <app-sf-badge text="4" tone="danger" [overlay]="true" position="Top" [options]="options()">
        <span class="target">กล่องงาน</span>
      </app-sf-badge>
      <app-sf-badge [dot]="true" tone="success" [overlay]="true" text="ใหม่" position="Bottom">
        <span class="target">แจ้งเตือน</span>
      </app-sf-badge>
      <div class="row">
        @for (item of tones; track item.tone) {
          <app-sf-badge [text]="item.text" [tone]="item.tone" />
        }
      </div>
    </div>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
    .row { display: flex; flex-wrap: wrap; gap: 8px; }
    .target {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 0 12px;
      border: 1px solid var(--border-glass);
      border-radius: 8px;
    }
  `,
})
export class BadgeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly tones = TONES;
  protected readonly options = computed<SfBadgeOptions>(() => ({
    ...(this.ctx.options() as SfBadgeOptions),
    motion: 'none',
  }));
}
