import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SF_PREVIEW_ENABLED } from '../sf-preview';
import { SfModernRichTextEditorComponent } from './sf-modern-rich-text-editor';

@Component({
  selector: 'app-catalog-modern-rich-text-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfModernRichTextEditorComponent, CatalogVariants, CatalogVariant],
  template: `
    @if (enabled) {
      <app-catalog-variants>
        <app-catalog-variant label="แถบสั้น">
          <app-sf-modern-rich-text-editor
            [value]="value"
            [placeholder]="placeholder"
            [toolbarItems]="toolbar"
            [options]="options"
          />
        </app-catalog-variant>
        <app-catalog-variant label="ไม่มีแถบเครื่องมือ">
          <app-sf-modern-rich-text-editor
            [value]="bareValue"
            [placeholder]="placeholder"
            [toolbarItems]="bareToolbar"
            [options]="bareOptions"
          />
        </app-catalog-variant>
      </app-catalog-variants>
    } @else {
      <p class="fine">SF_PREVIEW_ENABLED ปิดอยู่ ตัวห่อจึงไม่เรนเดอร์</p>
    }
  `,
  styles: `
    .fine {
      margin: var(--space-2) 0 0;
    }
  `,
})
export class ModernRichTextEditorCatalogDemo {
  protected readonly enabled = inject(SF_PREVIEW_ENABLED);
  protected readonly value = 'ร่างที่ยังไม่มีตัวแก้ไข Modern';
  protected readonly bareValue = 'ร่างที่ไม่มีแถบ';
  protected readonly placeholder = 'พิมพ์บันทึก';
  protected readonly toolbar = ['Bold', 'Italic', 'Underline'];
  protected readonly bareToolbar: readonly string[] = [];
  protected readonly options = { height: '280px' };
  protected readonly bareOptions = { height: '160px' };
}
