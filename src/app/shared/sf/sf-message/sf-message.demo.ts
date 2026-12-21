import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfMessageComponent, type SfMessageOptions } from './sf-message';

@Component({
  selector: 'app-catalog-message-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMessageComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <app-sf-message content="บันทึกแบบร่างแล้ว" [options]="options()" (closed)="closed.set(true)" />
        @if (closed()) {
          <p class="fine">ปิดข้อความแล้ว</p>
        }
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ · สำเร็จ">
        <app-sf-message severity="Success" variant="Outlined">
          <strong>ตรวจแล้ว</strong> พร้อมส่งต่อ
        </app-sf-message>
      </app-catalog-variant>
      <app-catalog-variant label="ข้อความ · คำเตือน">
        <app-sf-message content="ตรวจข้อมูลก่อนส่งต่อ" severity="Warning" variant="Text" />
      </app-catalog-variant>
      <app-catalog-variant label="กะทัดรัด · ผิดพลาด">
        <app-sf-message content="ส่งไม่สำเร็จ" severity="Error" variant="Filled" [compact]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class MessageCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly closed = signal(false);
  protected readonly options = computed<SfMessageOptions>(() => ({
    ...(this.ctx.options() as SfMessageOptions),
    motion: 'none',
  }));
}
