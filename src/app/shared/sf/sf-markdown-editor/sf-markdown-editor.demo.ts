import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { type RichTextEditorModel } from '@syncfusion/ej2-angular-richtexteditor';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogPick, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfMarkdownEditorComponent, SF_MARKDOWN_TOOLBAR_PROVIDERS } from './sf-markdown-editor';

const INITIAL = `# บันทึกประจำวัน

สรุปงานที่เปิดอยู่ของทีม

- ตรวจขอบเขต
- ส่งสรุป

> ทำให้สั้นก่อน

| รายการ | สถานะ |
| --- | --- |
| ขอบเขต | ร่าง |
| สรุป | กำลังทำ |
`;

/**
 * Registry toggles: toolbar (standard|compact), split, insert.
 * MarkdownEditorService is on the wrapper. This demo adds the toolbar providers.
 */
@Component({
  selector: 'app-catalog-markdown-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMarkdownEditorComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_MARKDOWN_TOOLBAR_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-markdown-editor
          [value]="initial"
          placeholder="เขียนมาร์กดาวน์"
          previewLabel="พรีวิว"
          [splitPreview]="split()"
          [options]="options()"
          (valueChange)="live.set($event)"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="checkFormatter()">
            ตรวจ formatter
          </button>
        </div>
        <p class="fine">{{ live().length }} อักขระในมาร์กดาวน์ · {{ formatterState() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ไม่แยกพรีวิว">
        <app-sf-markdown-editor
          [value]="plain"
          placeholder="เขียนมาร์กดาวน์"
          [splitPreview]="false"
          height="220px"
          [options]="plainOptions"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row {
      margin-top: var(--space-2-5);
    }
    .fine {
      margin: var(--space-2) 0 0;
    }
  `,
})
export class MarkdownEditorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, {
    optional: true,
  }) as SfCatalogToggleSource | null;
  private readonly editor = viewChild(SfMarkdownEditorComponent);
  protected readonly initial = INITIAL;
  protected readonly plain = '# สรุปสั้น\n\nไม่แยกพรีวิว';
  protected readonly plainOptions: Partial<RichTextEditorModel> = {
    toolbarSettings: { items: ['Bold', 'Italic', '|', 'OrderedList', 'UnorderedList'] },
  };
  protected readonly live = signal(INITIAL);
  protected readonly formatterState = signal('ยังไม่ตรวจ');
  protected readonly split = computed(() => catalogOn(this.ctx, 'split', true));
  protected readonly options = computed<Partial<RichTextEditorModel>>(() => ({
    toolbarSettings: {
      items: toolbarItems(
        catalogPick(this.ctx, 'toolbar', 'standard'),
        catalogOn(this.ctx, 'insert', true),
      ),
    },
  }));

  protected checkFormatter(): void {
    const formatter = this.editor()?.formatter() as { constructor?: { name?: string } } | null;
    this.formatterState.set(
      formatter?.constructor?.name === 'MarkdownFormatter' ? 'มี formatter' : 'ไม่มี formatter',
    );
  }
}

function toolbarItems(preset: string, insert: boolean): string[] {
  if (preset === 'compact') {
    return ['Bold', 'Italic', '|', 'OrderedList', 'UnorderedList', '|', 'Undo', 'Redo'];
  }
  const items = [
    'Bold',
    'Italic',
    'StrikeThrough',
    '|',
    'Formats',
    'OrderedList',
    'UnorderedList',
    '|',
    'CreateLink',
  ];
  if (insert) items.push('Image', 'CreateTable');
  items.push('|', 'Undo', 'Redo');
  return items;
}
