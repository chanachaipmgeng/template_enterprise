import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfProgressButtonComponent, type SfProgressButtonOptions } from './sf-progress-button';

@Component({
  selector: 'app-catalog-progress-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfProgressButtonComponent],
  template: `
    <app-sf-progress-button
      content="ส่งออก"
      variant="primary"
      iconCss="e-icons e-export"
      [enableProgress]="true"
      [duration]="2000"
      animationEffect="SlideLeft"
      [options]="options()"
      (begin)="phase.set('เริ่ม')"
      (progress)="onProgress($event)"
      (end)="phase.set('เสร็จ')"
      (fail)="phase.set('ไม่สำเร็จ')"
    />
    <p class="fine">สถานะ: {{ phase() }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class ProgressButtonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfProgressButtonOptions);
  protected readonly phase = signal('พร้อม');

  protected onProgress(event: { percent?: number }): void {
    this.phase.set(`กำลังทำ ${Math.round(event.percent ?? 0)}%`);
  }
}
