import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SF_PREVIEW_ENABLED } from '../sf-preview';
import { SfModernRichTextEditorComponent } from './sf-modern-rich-text-editor';

@Component({
  selector: 'app-catalog-modern-rich-text-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfModernRichTextEditorComponent],
  template: `
    <app-sf-modern-rich-text-editor
      [value]="value"
      [placeholder]="placeholder"
      [toolbarItems]="toolbar"
      [options]="options"
    />
    @if (!enabled) {
      <p class="fine">SF_PREVIEW_ENABLED ปิดอยู่ ตัวห่อจึงไม่เรนเดอร์</p>
    }
  `,
  styles: `
    .fine {
      margin: 8px 0 0;
    }
  `,
})
export class ModernRichTextEditorCatalogDemo {
  protected readonly enabled = inject(SF_PREVIEW_ENABLED);
  protected readonly value = 'ร่างที่ยังไม่มีตัวแก้ไข Modern';
  protected readonly placeholder = 'พิมพ์บันทึก';
  protected readonly toolbar = ['Bold', 'Italic', 'Underline'];
  protected readonly options = { height: '280px' };
}
