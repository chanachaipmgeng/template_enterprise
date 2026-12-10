import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfDialogService, type SfPredefinedDialogOptions, type SfPromptOptions } from './sf-dialog.service';

@Component({
  selector: 'app-catalog-predefined-dialogs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <button type="button" class="e-btn e-primary" (click)="alert()">แจ้งเตือน</button>
      <button type="button" class="e-btn" (click)="confirm()">ยืนยัน</button>
      <button type="button" class="e-btn" (click)="prompt()">ระบุค่า</button>
    </div>
    <p class="fine">{{ result() }}</p>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: 8px; }
    .fine { margin: 10px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class PredefinedDialogsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  private readonly dialogs = inject(SfDialogService);
  protected readonly result = signal('ยังไม่เรียกไดอะล็อก');
  private readonly dialogOptions = computed(() => dialogOptionsOf(this.ctx.options()));
  private readonly promptOptions = computed((): SfPromptOptions => {
    const raw = this.ctx.options();
    return {
      ...dialogOptionsOf(raw),
      value: typeof raw['value'] === 'string' ? raw['value'] : 'รายการใหม่',
      placeholder: typeof raw['placeholder'] === 'string' ? raw['placeholder'] : 'พิมพ์ชื่อ',
    };
  });

  protected async alert(): Promise<void> {
    await this.dialogs.alert('บันทึกแบบร่างแล้ว', this.dialogOptions());
    this.result.set('ปิดการแจ้งเตือนแล้ว');
  }

  protected async confirm(): Promise<void> {
    const ok = await this.dialogs.confirm('ลบรายการนี้?', this.dialogOptions());
    this.result.set(ok ? 'ยืนยันแล้ว' : 'ยกเลิก');
  }

  protected async prompt(): Promise<void> {
    const value = await this.dialogs.prompt('ชื่อรายการ', this.promptOptions());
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
