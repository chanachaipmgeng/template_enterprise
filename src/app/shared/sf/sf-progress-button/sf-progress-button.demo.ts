import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfProgressButtonComponent, type SfProgressButtonOptions } from './sf-progress-button';

@Component({
  selector: 'app-catalog-progress-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfProgressButtonComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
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
      </app-catalog-variant>
      <app-catalog-variant label="สำเร็จ · เลื่อนขวา">
        <app-sf-progress-button
          content="บันทึก"
          variant="success"
          iconCss="e-icons e-check"
          [enableProgress]="true"
          [duration]="2000"
          animationEffect="SlideRight"
        />
      </app-catalog-variant>
      <app-catalog-variant label="หมุน">
        <app-sf-progress-button
          content="กำลังตรวจ"
          variant="info"
          [enableProgress]="true"
          [duration]="2000"
          spinPosition="Center"
          animationEffect="None"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-progress-button content="ปิดใช้" variant="outline" [disabled]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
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
