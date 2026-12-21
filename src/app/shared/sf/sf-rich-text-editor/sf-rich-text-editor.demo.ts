import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ToolbarType, type RichTextEditorModel } from '@syncfusion/ej2-angular-richtexteditor';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  catalogOn,
  catalogOption,
  catalogPick,
  type SfCatalogToggleSource,
} from '../sf-catalog-demo';
import {
  SF_RTE_BASIC_TOOLBAR,
  SF_RTE_FULL_PROVIDERS,
  SfRichTextEditorComponent,
  type SfRteMention,
} from './sf-rich-text-editor';

const PEOPLE: readonly SfRteMention[] = [
  { text: 'มาลา' },
  { text: 'กันต์' },
  { text: 'อร' },
  { text: 'วิน' },
];

const INITIAL = '<p>สรุปงานที่เปิดอยู่ พิมพ์ @ เพื่อกล่าวถึงเพื่อนร่วมทีม</p>';

/**
 * Registry toggles:
 * toolbar (basic|full), media, source, mentions — no option key.
 * pasteCleanupSettings, showCharCount, quickToolbarSettings, enableHtmlSanitizer — option keys.
 */
@Component({
  selector: 'app-catalog-rich-text-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRichTextEditorComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_RTE_FULL_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-rich-text-editor
          [value]="initial"
          [placeholder]="placeholder"
          [height]="height"
          [preset]="preset()"
          [mentions]="mentions()"
          [options]="options()"
          (valueChange)="live.set($event)"
        />
        <p class="fine">{{ live().length }} อักขระในค่าล่าสุด</p>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว">
        <app-sf-rich-text-editor
          [value]="locked"
          placeholder="อ่านอย่างเดียว"
          height="180px"
          preset="basic"
          [readonly]="true"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine {
      margin: var(--space-2) 0 0;
    }
  `,
})
export class RichTextEditorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, {
    optional: true,
  }) as SfCatalogToggleSource | null;
  protected readonly initial = INITIAL;
  protected readonly locked = '<p>บันทึกนี้เปิดให้อ่านอย่างเดียว</p>';
  protected readonly placeholder = 'พิมพ์บันทึก';
  protected readonly height = '320px';
  protected readonly live = signal(INITIAL);

  protected readonly preset = computed(() =>
    catalogPick(this.ctx, 'toolbar', 'full') === 'basic' ? 'basic' : 'full',
  );
  protected readonly mentions = computed(() =>
    catalogOn(this.ctx, 'mentions', true) ? PEOPLE : [],
  );
  protected readonly options = computed<Partial<RichTextEditorModel>>(() => {
    const items = toolbarItems(
      this.preset(),
      catalogOn(this.ctx, 'media', true),
      catalogOn(this.ctx, 'source', true),
    );
    return {
      toolbarSettings: { enable: true, type: ToolbarType.MultiRow, items },
      showCharCount: catalogOption(this.ctx, 'showCharCount', true),
      enableHtmlSanitizer: catalogOption(this.ctx, 'enableHtmlSanitizer', true),
      quickToolbarSettings: catalogOption(this.ctx, 'quickToolbarSettings', { enable: true }),
      pasteCleanupSettings: catalogOption(this.ctx, 'pasteCleanupSettings', {
        prompt: false,
        plainText: false,
        keepFormat: false,
        deniedTags: ['script', 'style'],
      }),
    };
  });
}

function toolbarItems(preset: 'basic' | 'full', media: boolean, source: boolean): string[] {
  if (preset === 'basic' && !media && !source) return [...SF_RTE_BASIC_TOOLBAR];
  const items = [
    'Bold',
    'Italic',
    'Underline',
    'StrikeThrough',
    '|',
    'Formats',
    'Alignments',
    '|',
    'OrderedList',
    'UnorderedList',
  ];
  if (media) items.push('|', 'CreateLink', 'Image', 'CreateTable', 'Audio', 'Video');
  if (source) items.push('|', 'SourceCode');
  items.push('|', 'Undo', 'Redo');
  return items;
}
