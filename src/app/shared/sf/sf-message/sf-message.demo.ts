import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfMessageComponent, type SfMessageOptions } from './sf-message';

@Component({
  selector: 'app-catalog-message-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMessageComponent],
  template: `
    <div class="stack">
      <app-sf-message content="บันทึกแบบร่างแล้ว" [options]="options()" (closed)="closed.set(true)" />
      @if (closed()) {
        <p class="fine">ปิดข้อความแล้ว</p>
      }
      <app-sf-message [options]="options()">
        <strong>ตรวจแล้ว</strong> พร้อมส่งต่อ
      </app-sf-message>
    </div>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: 10px; }
    .fine { margin: 0; color: var(--muted); font-size: 13px; }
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
