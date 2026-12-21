import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type AssistViewModel, type ToolbarSettingsModel } from '@syncfusion/ej2-angular-interactive-chat';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfAiMockService } from '../sf-ai-mock/sf-ai-mock';
import { SfAiAssistViewComponent, type SfAiAssistViewOptions } from './sf-ai-assistview';

const SUGGESTIONS = ['สรุปรายการนี้', 'ร่างบันทึกสั้นๆ', 'ตรวจถ้อยคำ'];

const PROMPT_TOOLBAR = {
  items: [{ iconCss: 'e-icons e-assist-copy', tooltip: 'คัดลอกคำถาม' }],
};

const ATTACHMENTS = {
  saveUrl: '',
  removeUrl: '',
  allowedFileTypes: '.txt,.png,.pdf',
  maxFileSize: 512000,
  maximumCount: 3,
};

@Component({
  selector: 'app-sf-ai-assistview-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAiAssistViewComponent, CatalogVariants, CatalogVariant],
  template: `
    <p class="assist-demo__note">
      ส่งคำถามแล้วคำตอบจะค่อย ๆ ปรากฏจาก <code>SfAiMockService.stream</code> ไฟล์แนบถูกยกเลิกก่อนอัปโหลด
    </p>
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        @for (token of [shellKey()]; track token) {
          <app-sf-ai-assistview
            [promptSuggestions]="suggestions"
            promptSuggestionsHeader="คำถามที่ลองได้"
            [assist]="stream"
            [views]="views()"
            [toolbarSettings]="toolbar()"
            [promptToolbarSettings]="promptToolbar"
            [bannerTemplate]="banner()"
            [promptItemTemplate]="promptTemplate()"
            [attachmentSettings]="attachments"
            [options]="options()"
            (beforeAttachmentUpload)="keepOffline($event)"
          />
        }
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีไฟล์แนบ">
        <app-sf-ai-assistview
          [promptSuggestions]="suggestions"
          promptSuggestionsHeader="ลองถาม"
          promptPlaceholder="พิมพ์คำถามสั้นๆ"
          [assist]="stream"
          [toolbarSettings]="quietToolbar"
          [enableAttachments]="false"
          [showHeader]="true"
          height="280px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .assist-demo__note { margin: 0 0 var(--space-2-5); color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfAiAssistViewDemo {
  private readonly ai = inject(SfAiMockService);
  private readonly ctx = inject(CatalogDemoContext);

  protected readonly suggestions = SUGGESTIONS;
  protected readonly promptToolbar = PROMPT_TOOLBAR;
  protected readonly quietToolbar: ToolbarSettingsModel = { items: [] };
  protected readonly attachments = ATTACHMENTS;
  protected readonly stream = (prompt: string) => this.ai.stream(prompt);
  protected readonly options = computed(() => this.ctx.options() as SfAiAssistViewOptions);
  protected readonly shellKey = computed(() =>
    [this.ctx.on('views'), this.ctx.on('templates'), this.ctx.on('toolbar'), this.ctx.on('attachments')].join('-'),
  );
  protected readonly views = computed<AssistViewModel[]>(() =>
    this.ctx.on('views')
      ? [
          { type: 'Assist', name: 'ผู้ช่วย' },
          {
            type: 'Custom',
            name: 'บันทึก',
            viewTemplate: '<div style="padding:12px">บันทึกจำลอง ไม่ได้เชื่อมระบบ</div>',
          },
        ]
      : [],
  );
  protected readonly toolbar = computed<ToolbarSettingsModel>(() =>
    this.ctx.on('toolbar') ? { items: [{ text: 'ล้าง', align: 'Right', tooltip: 'ล้างบทสนทนา' }] } : { items: [] },
  );
  protected readonly banner = computed(() =>
    this.ctx.on('templates') ? '<div style="padding:12px">คำตอบมาจากตัวจำลองออฟไลน์</div>' : '',
  );
  protected readonly promptTemplate = computed(() =>
    this.ctx.on('templates') ? '<div style="padding:4px 0">${prompt}</div>' : '',
  );

  protected keepOffline(args: { cancel?: boolean }): void {
    args.cancel = true;
  }
}
