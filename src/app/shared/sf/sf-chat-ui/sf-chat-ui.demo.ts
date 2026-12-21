import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { type MessageModel, type UserModel } from '@syncfusion/ej2-angular-interactive-chat';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfChatUiComponent, type SfChatUiOptions } from './sf-chat-ui';

const ME: UserModel = { id: 'me', user: 'คุณ', avatarBgColor: '#5b6cff' };
const MALA: UserModel = { id: 'mala', user: 'มาลา', avatarBgColor: '#0f9f6e' };
const KAN: UserModel = { id: 'kan', user: 'กันต์', avatarBgColor: '#c47b00' };
const ORN: UserModel = { id: 'orn', user: 'อร', avatarBgColor: '#9b4dca' };

const MENTIONS: UserModel[] = [MALA, KAN, ORN];
const HISTORY = buildHistory();
const ATTACHMENTS = {
  saveUrl: '',
  removeUrl: '',
  allowedFileTypes: '.txt,.png,.pdf',
  maxFileSize: 512000,
};

@Component({
  selector: 'app-sf-chat-ui-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChatUiComponent, CatalogVariants, CatalogVariant],
  template: `
    <p class="chat-demo__note">
      แถบข้อความมีคัดลอก ตอบกลับ และลบ พิมพ์ @ เพื่อกล่าวถึงคนในรายการ ไฟล์แนบถูกยกเลิกก่อนอัปโหลด
    </p>
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        @for (token of [shellKey()]; track token) {
          <app-sf-chat-ui
            [user]="me"
            [messages]="history"
            headerText="แชททีม"
            placeholder="พิมพ์ข้อความ ใช้ @ เพื่อกล่าวถึง"
            timeStampFormat="dd/MM HH:mm"
            [showTimeBreak]="true"
            [autoScrollToBottom]="true"
            [typingUsers]="typingUsers()"
            [mentionUsers]="mentionUsers()"
            [attachmentSettings]="attachments"
            emptyChatTemplate="<div style='padding:16px'>ยังไม่มีข้อความ</div>"
            [options]="options()"
            (messageSend)="onSend()"
            (beforeAttachmentUpload)="keepOffline($event)"
          />
        }
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีเวลา">
        <app-sf-chat-ui
          [user]="me"
          [messages]="shortHistory"
          headerText="ข้อความสั้น"
          placeholder="พิมพ์ข้อความ"
          [showTimeStamp]="false"
          [showTimeBreak]="false"
          [enableAttachments]="false"
          height="280px"
          emptyChatTemplate="<div style='padding:16px'>ยังไม่มีข้อความ</div>"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .chat-demo__note { margin: 0 0 var(--space-2-5); color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfChatUiDemo {
  private readonly ctx = inject(CatalogDemoContext);
  private readonly chat = viewChild(SfChatUiComponent);

  protected readonly me = ME;
  protected readonly history = HISTORY;
  protected readonly shortHistory = HISTORY.slice(0, 4).map((message) => ({ ...message }));
  protected readonly attachments = ATTACHMENTS;
  protected readonly options = computed(() => this.ctx.options() as SfChatUiOptions);
  protected readonly shellKey = computed(() => {
    const options = this.ctx.options();
    return [options['loadOnDemand'] ? 1 : 0, options['enableAttachments'] ? 1 : 0, options['showTimeStamp'] === false ? 0 : 1].join('-');
  });
  protected readonly typingUsers = computed(() => (this.flag('typing', false) ? [MALA] : []));
  protected readonly mentionUsers = computed(() => (this.flag('mention', true) ? MENTIONS : []));

  protected onSend(): void {
    window.setTimeout(() => {
      this.chat()?.addMessage({
        text: 'รับทราบ จะบันทึกไว้ในรายการนี้',
        author: MALA,
        timeStamp: new Date(),
      });
    }, 400);
  }

  protected keepOffline(args: { cancel?: boolean }): void {
    args.cancel = true;
  }

  private flag(id: string, fallback: boolean): boolean {
    const values = this.ctx.values();
    if (!Object.prototype.hasOwnProperty.call(values, id)) return fallback;
    return Boolean(values[id]);
  }
}

function buildHistory(): MessageModel[] {
  const authors = [MALA, KAN, ME, ORN];
  const lines = ['รับทราบ', 'ส่งร่างแล้ว', 'ขอดูรายการเพิ่ม', 'นัดพรุ่งนี้เช้า', 'บันทึกไว้แล้ว'];
  const start = new Date(2026, 11, 9, 9, 0, 0).getTime();
  return Array.from({ length: 36 }, (_, index) => ({
    id: `m-${index + 1}`,
    text: `${lines[index % lines.length]} (${index + 1})`,
    author: authors[index % authors.length],
    timeStamp: new Date(start + index * 45 * 60 * 1000),
  }));
}
