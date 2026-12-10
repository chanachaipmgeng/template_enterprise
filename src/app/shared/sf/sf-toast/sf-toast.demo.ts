import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ToastModel } from '@syncfusion/ej2-angular-notifications';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfToastComponent, SfToastService, sfToastTitle, type SfToastSeverity } from './sf-toast';

const ITEMS: readonly { severity: SfToastSeverity; label: string; css: string; content: string }[] = [
  { severity: 'info', label: 'ข้อมูล', css: 'e-info', content: 'บันทึกแบบร่างแล้ว' },
  { severity: 'success', label: 'สำเร็จ', css: 'e-success', content: 'แบบร่างถูกเก็บ' },
  { severity: 'warning', label: 'คำเตือน', css: 'e-warning', content: 'ตรวจข้อมูลก่อนส่งต่อ' },
  { severity: 'error', label: 'ผิดพลาด', css: 'e-danger', content: 'ส่งไม่สำเร็จ' },
];

@Component({
  selector: 'app-catalog-toast-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfToastComponent],
  template: `
    <app-sf-toast
      [position]="{ X: 'Right', Y: 'Bottom' }"
      [timeOut]="3200"
      [showProgressBar]="true"
      [newestOnTop]="true"
      [showCloseButton]="true"
      [options]="options()"
    />
    <div class="row">
      @for (item of items; track item.severity) {
        <button type="button" [class]="'e-btn ' + item.css" (click)="send(item)">{{ item.label }}</button>
      }
    </div>
    <p class="fine">{{ note() || 'หัวข้อภาษาไทยมาจาก locale ของ toast' }}</p>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: 8px; }
    .fine { margin: 10px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class ToastCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  private readonly toasts = inject(SfToastService);
  protected readonly items = ITEMS;
  protected readonly note = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ToastModel>);

  protected send(item: (typeof ITEMS)[number]): void {
    this.toasts.show({
      severity: item.severity,
      content: item.content,
      buttons: [
        {
          text: 'รับทราบ',
          click: () => this.note.set(`รับทราบ: ${sfToastTitle(item.severity)}`),
        },
      ],
    });
  }
}
