import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ButtonPropsModel } from '@syncfusion/ej2-popups';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfDialogComponent, type SfDialogOptions } from './sf-dialog';

@Component({
  selector: 'app-catalog-dialog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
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
      </app-catalog-variant>
      <app-catalog-variant label="โมดัล">
        <button type="button" class="e-btn" (click)="modalOpen.set(true)">เปิดโมดัล</button>
        <app-sf-dialog
          header="โมดัล"
          width="360px"
          [visible]="modalOpen()"
          [modal]="true"
          [showCloseIcon]="true"
          [buttons]="modalButtons"
          (closed)="modalOpen.set(false)"
        >
          <p>พื้นหลังถูกบัง ปิดจากปุ่มมุมหรือปุ่มด้านล่าง</p>
        </app-sf-dialog>
      </app-catalog-variant>
      <app-catalog-variant label="ลากได้">
        <button type="button" class="e-btn" (click)="floatOpen.set(true)">เปิดแบบลากได้</button>
        <app-sf-dialog
          header="ลากได้"
          width="320px"
          [visible]="floatOpen()"
          [modal]="false"
          [draggable]="true"
          [showCloseIcon]="true"
          (closed)="floatOpen.set(false)"
        >
          <p>ลากแถบหัวเรื่องได้ และพื้นหลังยังกดได้</p>
        </app-sf-dialog>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    p { margin: 0; }
    p + p { margin-top: var(--space-2); }
  `,
})
export class DialogCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly open = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly floatOpen = signal(false);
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
  protected readonly modalButtons: ButtonPropsModel[] = [
    { buttonModel: { content: 'ปิด', isPrimary: true }, click: () => this.modalOpen.set(false) },
  ];
}

function toggleOr(ctx: CatalogDemoContext, id: string, fallback: boolean): boolean {
  if (!ctx.entry()?.toggles.some((toggle) => toggle.id === id)) return fallback;
  return ctx.on(id);
}
