import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BlockType, ContentType, type BlockModel } from '@syncfusion/ej2-angular-blockeditor';
import { type SelectEventArgs } from '@syncfusion/ej2-angular-dropdowns';
import { type RibbonTabModel } from '@syncfusion/ej2-ribbon';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { SfBlockEditorComponent } from '../../../shared/sf/sf-block-editor/sf-block-editor';
import {
  SfInlineAiAssistComponent,
  type SfInlineAiCommand,
} from '../../../shared/sf/sf-inline-ai-assist/sf-inline-ai-assist';
import { SF_MARKDOWN_TOOLBAR_PROVIDERS, SfMarkdownEditorComponent } from '../../../shared/sf/sf-markdown-editor/sf-markdown-editor';
import { SfMentionComponent } from '../../../shared/sf/sf-mention/sf-mention';
import { SfModernRichTextEditorComponent } from '../../../shared/sf/sf-modern-rich-text-editor/sf-modern-rich-text-editor';
import { SF_PREVIEW_ENABLED } from '../../../shared/sf/sf-preview';
import { SfRibbonComponent } from '../../../shared/sf/sf-ribbon/sf-ribbon';
import {
  SF_RTE_SOURCE_PROVIDERS,
  SF_RTE_TOOLBAR_PROVIDERS,
  SfRichTextEditorComponent,
  type SfRteMention,
} from '../../../shared/sf/sf-rich-text-editor/sf-rich-text-editor';
import { PORTRAIT, SHOWCASE_PEOPLE } from '../fixtures';

const NOTE_TABS: RibbonTabModel[] = [
  {
    id: 'notes',
    header: 'บันทึก',
    groups: [
      {
        id: 'clip',
        header: 'คลิปบอร์ด',
        collections: [
          {
            items: [
              { type: 'Button', buttonSettings: { content: 'วาง', iconCss: 'e-icons e-paste' } },
              { type: 'Button', buttonSettings: { content: 'คัดลอก', iconCss: 'e-icons e-copy' } },
            ],
          },
        ],
      },
      {
        id: 'review',
        header: 'ทบทวน',
        collections: [
          {
            items: [
              { type: 'Button', buttonSettings: { content: 'มติ', iconCss: 'e-icons e-check' } },
              { type: 'Button', buttonSettings: { content: 'งานค้าง', iconCss: 'e-icons e-clock' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'share',
    header: 'แชร์',
    groups: [
      {
        id: 'team',
        header: 'ทีม',
        collections: [
          {
            items: [
              { type: 'Button', buttonSettings: { content: 'ส่งให้มาลา', iconCss: 'e-icons e-people' } },
            ],
          },
        ],
      },
    ],
  },
];

const COMMANDS: readonly SfInlineAiCommand[] = [
  { id: 'decisions', label: 'สรุปมติ', prompt: 'สรุปมติของการประชุมคำขอ R-204' },
  { id: 'actions', label: 'งานที่ต้องทำ', prompt: 'ดึงรายการที่ต้องทำจากบันทึกประชุม' },
  { id: 'formal', label: 'ภาษาทางการ', prompt: 'เขียนมติใหม่เป็นภาษาทางการ' },
];

const NOTES = `<p>ประชุมสั้นเรื่องคำขอ R-204 ร่างขอบเขต วันที่ 11 ธ.ค. 2026</p><ul><li>มาลาส่งรูปหน้าปกภายในวันนี้</li><li>กันต์นัดตรวจเอกสารช่วงบ่าย</li><li>อรตรวจถ้อยคำก่อนปิดคำขอ</li></ul><p>พิมพ์ @ เพื่อกล่าวถึงคนในที่ประชุม</p>`;

const MARKDOWN = `# มติสั้น

- มาลาส่งรูปหน้าปกภายในวันนี้
- กันต์นัดตรวจเอกสารช่วงบ่าย
- อรตรวจถ้อยคำขอบเขต

กำหนด 11 ธ.ค. 2026
`;

const BLOCKS: readonly BlockModel[] = [
  {
    id: 'h1',
    blockType: BlockType.Heading,
    properties: { level: 1 },
    content: [{ contentType: ContentType.Text, content: 'วาระประชุม R-204' }],
  },
  {
    id: 'p1',
    blockType: BlockType.Paragraph,
    content: [{ contentType: ContentType.Text, content: 'มติของวันที่ 11 ธ.ค. 2026' }],
  },
  {
    id: 'c1',
    blockType: BlockType.Checklist,
    properties: { isChecked: false },
    content: [{ contentType: ContentType.Text, content: 'มาลาส่งรูปหน้าปก' }],
  },
  {
    id: 'c2',
    blockType: BlockType.Checklist,
    properties: { isChecked: true },
    content: [{ contentType: ContentType.Text, content: 'กันต์จองช่วงบ่ายแล้ว' }],
  },
  {
    id: 'c3',
    blockType: BlockType.Checklist,
    properties: { isChecked: false },
    content: [{ contentType: ContentType.Text, content: 'อรตรวจถ้อยคำขอบเขต' }],
  },
  {
    id: 'quote',
    blockType: BlockType.Quote,
    content: [{ contentType: ContentType.Text, content: 'ทำให้สั้นก่อนส่งต่อ' }],
  },
  {
    id: 'cover',
    blockType: BlockType.Image,
    properties: { src: PORTRAIT, altText: 'มาลา ศรีสุข' },
  },
];

@Component({
  selector: 'app-showcase-editors-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    SfRibbonComponent,
    SfRichTextEditorComponent,
    SfModernRichTextEditorComponent,
    SfMarkdownEditorComponent,
    SfBlockEditorComponent,
    SfMentionComponent,
    SfInlineAiAssistComponent,
  ],
  providers: [...SF_RTE_TOOLBAR_PROVIDERS, ...SF_RTE_SOURCE_PROVIDERS, ...SF_MARKDOWN_TOOLBAR_PROVIDERS],
  template: `
    <div class="notes">
      <app-section-card title="บันทึกการประชุม" subtitle="คำขอ R-204 · 11 ธ.ค. 2026" badge="ร่าง" badgeTone="info">
        <div class="stack">
          <app-sf-ribbon [tabs]="tabs" layout="Simplified" [hideLayoutSwitcher]="true" />
          <app-sf-rich-text-editor
            [value]="notes"
            placeholder="พิมพ์บันทึกการประชุม ใช้ @ เพื่อกล่าวถึง"
            height="320px"
            preset="basic"
            [mentions]="mentions"
          />
          <p id="showcase-editors-note" class="note-target">
            มติ: {{ people[0].name }} ส่งรูปหน้าปกภายในวันนี้ {{ people[1].name }} นัดตรวจช่วงบ่าย
            {{ people[2].name }} ตรวจถ้อยคำก่อนปิดคำขอ
          </p>
          <app-sf-inline-ai-assist
            target="#showcase-editors-note"
            [commands]="commands"
            placeholder="สั่งสรุปมติหรือถามจากบันทึก"
          />
        </div>
      </app-section-card>

      <div class="editor-pair">
        <app-section-card title="มอบหมายในที่ประชุม" subtitle="พิมพ์ @ แล้วเลือกชื่อที่มีช่องว่าง">
          <div class="stack">
            <label class="fine" for="showcase-editors-assign">งานที่มอบในห้อง</label>
            <app-sf-mention
              [data]="mentionPeople"
              [fields]="mentionFields"
              mentionChar="@"
              groupBy="team"
              [allowSpaces]="true"
              [showMentionChar]="true"
              [highlight]="true"
              (select)="onMention($event)"
            >
              <textarea id="showcase-editors-assign" class="e-input" rows="4" placeholder="เช่น @มาลา ศรีสุข ช่วยส่งรูปหน้าปก"></textarea>
            </app-sf-mention>
            <p class="fine">กล่าวถึง: {{ mentioned() || 'ยังไม่เลือก' }}</p>
          </div>
        </app-section-card>

        <app-section-card title="วาระฉบับมาร์กดาวน์" subtitle="ข้อความสั้นสำหรับแชร์ในแชททีม">
          <app-sf-markdown-editor [value]="markdown" placeholder="เขียนมาร์กดาวน์สั้น ๆ" height="220px" />
        </app-section-card>
      </div>

      <app-section-card title="วาระแบบบล็อก" subtitle="ลากเรียงหัวข้อได้ พิมพ์ / เพื่อเลือกชนิดบล็อก">
        <app-sf-block-editor [blocks]="blocks" height="360px" [dragReorder]="true" />
      </app-section-card>

      <app-section-card title="ตัวแก้ไขรุ่นใหม่" subtitle="สาย 32.2 ยังไม่มี Modern Rich Text Editor" [delay]="40">
        @if (!previewEnabled) {
          <p class="fine">SF_PREVIEW_ENABLED ปิดอยู่ ตัวห่อจึงไม่เรนเดอร์</p>
        }
        <app-sf-modern-rich-text-editor
          [value]="modernValue"
          placeholder="พิมพ์บันทึกประชุม"
          [toolbarItems]="modernToolbar"
          height="160px"
        />
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .notes { display: grid; gap: var(--space-3-5); }
    .stack { display: grid; gap: var(--space-2-5); }
    .editor-pair {
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
      gap: var(--space-3-5);
      align-items: start;
    }
    .note-target {
      margin: 0;
      padding: var(--space-3);
      border-radius: var(--radius-md);
      border: 1px dashed var(--border-glass);
      background: var(--paper, transparent);
    }
    textarea {
      width: 100%;
      box-sizing: border-box;
      min-height: 96px;
      resize: vertical;
      font: inherit;
      padding: var(--space-2) var(--space-2-5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-glass);
      background: var(--paper, transparent);
      color: inherit;
    }
    @media (max-width: 900px) {
      .editor-pair { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseEditorsScreen {
  protected readonly previewEnabled = inject(SF_PREVIEW_ENABLED);
  protected readonly people = SHOWCASE_PEOPLE;
  protected readonly tabs = NOTE_TABS;
  protected readonly commands = COMMANDS;
  protected readonly notes = NOTES;
  protected readonly markdown = MARKDOWN;
  protected readonly blocks = BLOCKS;
  protected readonly modernValue = 'ร่างบันทึกที่ยังไม่มีตัวแก้ไข Modern';
  protected readonly modernToolbar = ['Bold', 'Italic', 'Underline'];
  protected readonly mentions: readonly SfRteMention[] = SHOWCASE_PEOPLE.map((person) => ({
    text: person.name.split(' ')[0] || person.name,
  }));
  protected readonly mentionPeople = SHOWCASE_PEOPLE.map((person) => ({
    id: person.id,
    text: person.name,
    team: person.team,
  }));
  protected readonly mentionFields = { text: 'text', value: 'id' };
  protected readonly mentioned = signal('');

  protected onMention(event: SelectEventArgs): void {
    const data = event.itemData as { text?: string } | undefined;
    this.mentioned.set(data?.text ?? '');
  }
}
