import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  BlockType,
  type BlockModel,
  type CommandItemModel,
  ContentType,
} from '@syncfusion/ej2-angular-blockeditor';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogPick, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfBlockEditorComponent } from './sf-block-editor';

const IMAGE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="72"><rect width="320" height="72" fill="#3154cc"/><text x="16" y="44" fill="#ffffff" font-size="20">ภาพตัวอย่าง</text></svg>',
  );

const ALL_BLOCKS: readonly BlockModel[] = [
  {
    id: 'h1',
    blockType: BlockType.Heading,
    properties: { level: 1 },
    content: [{ contentType: ContentType.Text, content: 'บันทึกประจำวัน' }],
  },
  {
    id: 'p1',
    blockType: BlockType.Paragraph,
    content: [{ contentType: ContentType.Text, content: 'สรุปงานที่เปิดอยู่' }],
  },
  {
    id: 'list',
    blockType: BlockType.BulletList,
    content: [{ contentType: ContentType.Text, content: 'มาลาตรวจขอบเขต' }],
  },
  {
    id: 'check',
    blockType: BlockType.Checklist,
    properties: { isChecked: false },
    content: [{ contentType: ContentType.Text, content: 'ส่งสรุป' }],
  },
  {
    id: 'quote',
    blockType: BlockType.Quote,
    content: [{ contentType: ContentType.Text, content: 'ทำให้สั้นก่อน' }],
  },
  {
    id: 'code',
    blockType: BlockType.Code,
    properties: { language: 'plaintext' },
    content: [{ contentType: ContentType.Text, content: 'status: draft' }],
  },
  {
    id: 'image',
    blockType: BlockType.Image,
    properties: { src: IMAGE, altText: 'แถบสีตัวอย่าง' },
  },
];

const CHECKLIST: readonly BlockModel[] = [
  {
    id: 'c1',
    blockType: BlockType.Checklist,
    properties: { isChecked: true },
    content: [{ contentType: ContentType.Text, content: 'เปิดงาน' }],
  },
  {
    id: 'c2',
    blockType: BlockType.Checklist,
    properties: { isChecked: false },
    content: [{ contentType: ContentType.Text, content: 'ปิดงาน' }],
  },
];

const CORE_COMMANDS: readonly CommandItemModel[] = [
  {
    id: 'paragraph-command',
    type: BlockType.Paragraph,
    label: 'ย่อหน้า',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-paragraph',
  },
  {
    id: 'heading1-command',
    type: BlockType.Heading,
    label: 'หัวข้อ',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-h1',
  },
  {
    id: 'bullet-command',
    type: BlockType.BulletList,
    label: 'รายการจุด',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-bullet-list',
  },
  {
    id: 'numbered-command',
    type: BlockType.NumberedList,
    label: 'รายการเลข',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-numbered-list',
  },
  {
    id: 'checklist-command',
    type: BlockType.Checklist,
    label: 'รายการตรวจ',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-checklist',
  },
  {
    id: 'quote-command',
    type: BlockType.Quote,
    label: 'คำพูด',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-quote',
  },
  {
    id: 'code-command',
    type: BlockType.Code,
    label: 'โค้ด',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-be-code',
  },
  {
    id: 'image-command',
    type: BlockType.Image,
    label: 'รูป',
    groupBy: 'บล็อก',
    iconCss: 'e-icons e-image',
  },
];

/**
 * Registry toggles: sample (all|checklist), commands (built-in|core), drag, json.
 */
@Component({
  selector: 'app-catalog-block-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBlockEditorComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        @for (key of [editorKey()]; track key) {
          <app-sf-block-editor
            [blocks]="blocks()"
            [commands]="commands()"
            [dragReorder]="drag()"
            (blocksChange)="onBlocks($event)"
          />
        }
        @if (showJson()) {
          <pre class="json">{{ jsonText() }}</pre>
        }
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว">
        <app-sf-block-editor
          [blocks]="checklist"
          [readOnly]="true"
          [dragReorder]="false"
          height="240px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .json {
      margin: var(--space-2-5) 0 0;
      max-height: 180px;
      overflow: auto;
      padding: var(--space-2-5);
      border-radius: var(--radius-md);
      background: var(--paper, transparent);
      font-size: var(--text-sm);
    }
  `,
})
export class BlockEditorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, {
    optional: true,
  }) as SfCatalogToggleSource | null;
  protected readonly jsonText = signal('');
  protected readonly checklist: readonly BlockModel[] = CHECKLIST.map((block) => ({ ...block }));
  protected readonly sample = computed(() => catalogPick(this.ctx, 'sample', 'all'));
  protected readonly commandMode = computed(() => catalogPick(this.ctx, 'commands', 'built-in'));
  protected readonly editorKey = computed(() => `${this.sample()}|${this.commandMode()}`);
  protected readonly blocks = computed(() =>
    this.sample() === 'checklist' ? CHECKLIST : ALL_BLOCKS,
  );
  protected readonly commands = computed(() =>
    this.commandMode() === 'core' ? CORE_COMMANDS : null,
  );
  protected readonly drag = computed(() => catalogOn(this.ctx, 'drag', true));
  protected readonly showJson = computed(() => catalogOn(this.ctx, 'json', true));

  protected onBlocks(blocks: readonly BlockModel[]): void {
    this.jsonText.set(JSON.stringify(blocks, null, 2));
  }
}
