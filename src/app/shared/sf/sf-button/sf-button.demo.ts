import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfButtonComponent, type SfButtonOptions, type SfButtonVariant } from './sf-button';

const SAMPLES: readonly { variant: SfButtonVariant; label: string; iconCss?: string }[] = [
  { variant: 'primary', label: 'หลัก', iconCss: 'e-icons e-check' },
  { variant: 'success', label: 'สำเร็จ' },
  { variant: 'info', label: 'ข้อมูล' },
  { variant: 'warning', label: 'เตือน' },
  { variant: 'danger', label: 'อันตราย' },
  { variant: 'flat', label: 'แบน' },
  { variant: 'outline', label: 'เส้นขอบ' },
  { variant: 'round', label: 'กลม', iconCss: 'e-icons e-plus' },
];

@Component({
  selector: 'app-catalog-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent],
  template: `
    <div class="row">
      <app-sf-button
        content="บันทึกแบบร่าง"
        variant="primary"
        iconCss="e-icons e-check"
        [stateMotion]="true"
        [pressed]="pressed()"
        [options]="options()"
        (pressedChange)="pressed.set($event)"
        (clicked)="clicks.update((count) => count + 1)"
      />
    </div>
    <p class="fine">กด {{ clicks() }} ครั้ง · สถานะ {{ pressed() ? 'เลือก' : 'ปกติ' }}</p>
    <div class="row">
      @for (sample of samples; track sample.variant) {
        <app-sf-button [content]="sample.label" [variant]="sample.variant" [iconCss]="sample.iconCss ?? ''" [stateMotion]="true" />
      }
    </div>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .row + .row { margin-top: 12px; }
    .fine { margin: 8px 0 12px; color: var(--muted); font-size: 13px; }
  `,
})
export class ButtonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly samples = SAMPLES;
  protected readonly options = computed(() => this.ctx.options() as SfButtonOptions);
  protected readonly pressed = signal(false);
  protected readonly clicks = signal(0);
}
