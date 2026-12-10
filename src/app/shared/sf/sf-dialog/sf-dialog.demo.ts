import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ButtonPropsModel } from '@syncfusion/ej2-popups';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfDialogComponent, type SfDialogOptions } from './sf-dialog';

@Component({
  selector: 'app-catalog-dialog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent],
  template: `
    <button type="button" class="e-btn e-primary" (click)="open.set(true)">เปิดไดอะล็อก</button>
    <app-sf-dialog
      header="ตัวอย่าง"
      width="420px"
      [visible]="open()"
      [modal]="modal()"
      [draggable]="draggable()"
      [resizable]="resizable()"
      [closeOnEscape]="closeOnEscape()"
      [showCloseIcon]="showCloseIcon()"
      [fullscreen]="fullscreen()"
      [fullscreenOnMobile]="fullscreenOnMobile()"
      [buttons]="buttons"
      [options]="options()"
      (closed)="open.set(false)"
    >
      <p>ข้อความจำลองในไดอะล็อก ปิดได้จากปุ่มมุม ปุ่มด้านล่าง หรือปุ่ม Escape</p>
      <p footer>ท้ายไดอะล็อก</p>
    </app-sf-dialog>
  `,
  styles: `
    p { margin: 0; }
    p + p { margin-top: 8px; }
  `,
})
export class DialogCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly open = signal(false);
  protected readonly options = computed(() => this.ctx.options() as SfDialogOptions);
  protected readonly modal = computed(() => toggleOr(this.ctx, 'modal', true));
  protected readonly draggable = computed(() => this.ctx.on('draggable'));
  protected readonly resizable = computed(() => this.ctx.on('resizable'));
  protected readonly closeOnEscape = computed(() => toggleOr(this.ctx, 'closeOnEscape', true));
  protected readonly showCloseIcon = computed(() => toggleOr(this.ctx, 'showCloseIcon', true));
  protected readonly fullscreen = computed(() => this.ctx.on('fullscreen'));
  protected readonly fullscreenOnMobile = computed(() => this.ctx.on('fullscreenOnMobile'));
  protected readonly buttons: ButtonPropsModel[] = [
    { buttonModel: { content: 'ยกเลิก' }, click: () => this.open.set(false) },
    { buttonModel: { content: 'ตกลง', isPrimary: true }, click: () => this.open.set(false) },
  ];
}

function toggleOr(ctx: CatalogDemoContext, id: string, fallback: boolean): boolean {
  if (!ctx.entry()?.toggles.some((toggle) => toggle.id === id)) return fallback;
  return ctx.on(id);
}
