import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfDialogService, type SfPredefinedDialogOptions } from './sf-dialog.service';

@Component({
  selector: 'app-catalog-predefined-dialogs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="แจ้งเตือน">
        <button type="button" class="e-btn e-primary" (click)="alert()">เปิดการแจ้งเตือน</button>
      </app-catalog-variant>
      <app-catalog-variant label="ยืนยัน">
        <button type="button" class="e-btn" (click)="confirm()">เปิดการยืนยัน</button>
      </app-catalog-variant>
      <app-catalog-variant label="ระบุค่า">
        <button type="button" class="e-btn" (click)="prompt()">เปิดช่องระบุค่า</button>
      </app-catalog-variant>
    </app-catalog-variants>
    <p class="fine">{{ result() }}</p>
  `,
  styles: `
    .fine { margin: var(--space-2-5) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class PredefinedDialogsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  private readonly dialogs = inject(SfDialogService);
  protected readonly result = signal('ยังไม่เรียกไดอะล็อก');
  private readonly dialogOptions = computed(() => dialogOptionsOf(this.ctx.options()));

  protected async alert(): Promise<void> {
    await this.dialogs.alert('บันทึกแบบร่างแล้ว', this.dialogOptions());
    this.result.set('ปิดการแจ้งเตือนแล้ว');
  }

  protected async confirm(): Promise<void> {
    const ok = await this.dialogs.confirm('ลบรายการนี้?');
    this.result.set(ok ? 'ยืนยันแล้ว' : 'ยกเลิก');
  }

  protected async prompt(): Promise<void> {
    const value = await this.dialogs.prompt('ชื่อรายการ', { value: 'รายการใหม่', placeholder: 'พิมพ์ชื่อ' });
    this.result.set(value == null ? 'ยกเลิก' : `ค่า: ${value}`);
  }
}

function dialogOptionsOf(raw: Record<string, unknown>): SfPredefinedDialogOptions {
  const options: SfPredefinedDialogOptions = {};
  if (typeof raw['title'] === 'string') options.title = raw['title'];
  if (typeof raw['okText'] === 'string') options.okText = raw['okText'];
  if (typeof raw['cancelText'] === 'string') options.cancelText = raw['cancelText'];
  if (typeof raw['width'] === 'string' || typeof raw['width'] === 'number') options.width = raw['width'];
  if (typeof raw['isModal'] === 'boolean') options.isModal = raw['isModal'];
  if (typeof raw['cssClass'] === 'string') options.cssClass = raw['cssClass'];
  return options;
}
