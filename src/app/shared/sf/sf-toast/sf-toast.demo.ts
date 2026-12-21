import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ToastModel, type ToastPositionModel } from '@syncfusion/ej2-angular-notifications';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfToastComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-sf-toast
      [position]="{ X: 'Right', Y: 'Bottom' }"
      [timeOut]="3200"
      [showProgressBar]="true"
      [newestOnTop]="true"
      [showCloseButton]="true"
      [options]="options()"
    />
    <app-catalog-variants>
      <app-catalog-variant label="ความรุนแรง">
        <div class="row">
          @for (item of items; track item.severity) {
            <button type="button" [class]="'e-btn ' + item.css" (click)="send(item)">{{ item.label }}</button>
          }
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="มุมซ้ายล่าง">
        <div class="row">
          <button type="button" class="e-btn e-warning" (click)="send(items[2], leftBottom)">คำเตือน</button>
          <button type="button" class="e-btn e-danger" (click)="send(items[3], leftBottom)">ผิดพลาด</button>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="กึ่งกลางบน">
        <div class="row">
          <button type="button" class="e-btn e-info" (click)="send(items[0], centerTop)">ข้อมูล</button>
          <button type="button" class="e-btn e-success" (click)="send(items[1], centerTop)">สำเร็จ</button>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ซ้อนด้านบน">
        <div class="row">
          <button type="button" class="e-btn" (click)="stack()">ส่งสองข้อความ</button>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
    <p class="fine">{{ note() || 'หัวข้อภาษาไทยมาจาก locale ของ toast' }}</p>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .fine { margin: var(--space-2-5) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ToastCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  private readonly toasts = inject(SfToastService);
  protected readonly items = ITEMS;
  protected readonly note = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ToastModel>);
  protected readonly leftBottom: ToastPositionModel = { X: 'Left', Y: 'Bottom' };
  protected readonly centerTop: ToastPositionModel = { X: 'Center', Y: 'Top' };
  protected readonly rightTop: ToastPositionModel = { X: 'Right', Y: 'Top' };

  protected send(item: (typeof ITEMS)[number], position?: ToastPositionModel): void {
    this.toasts.show({
      severity: item.severity,
      content: item.content,
      position,
      buttons: [
        {
          text: 'รับทราบ',
          click: () => this.note.set(`รับทราบ: ${sfToastTitle(item.severity)}`),
        },
      ],
    });
  }

  protected stack(): void {
    this.send(this.items[1], this.rightTop);
    this.send(this.items[3], this.rightTop);
  }
}
