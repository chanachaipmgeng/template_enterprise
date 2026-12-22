import { ChangeDetectionStrategy, Component, DestroyRef, inject, viewChild } from '@angular/core';
import { type MessageModel, type PromptModel, type UserModel } from '@syncfusion/ej2-angular-interactive-chat';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { SfAiMockService } from '../../../shared/sf/sf-ai-mock/sf-ai-mock';
import { SfAiAssistViewComponent } from '../../../shared/sf/sf-ai-assistview/sf-ai-assistview';
import { SfChatUiComponent } from '../../../shared/sf/sf-chat-ui/sf-chat-ui';
import { PORTRAIT, SHOWCASE_PEOPLE } from '../fixtures';

const COLORS = ['#0f766e', '#c47b00', '#5b4db3'];

const TEAM: UserModel[] = SHOWCASE_PEOPLE.map((person, index) => ({
  id: person.id,
  user: person.name,
  avatarUrl: person.avatarUrl,
  avatarBgColor: COLORS[index] ?? '#3154cc',
}));

const ME: UserModel = { id: 'me', user: 'คุณ', avatarBgColor: '#3154cc' };

const HISTORY: MessageModel[] = [
  { id: 'c1', text: 'เปิดคำขอ R-204 แล้ว ช่วยตรวจร่างขอบเขต', author: TEAM[0], timeStamp: at(9, 5) },
  { id: 'c2', text: 'รับเรื่อง จะนัดตรวจช่วงบ่าย', author: TEAM[1], timeStamp: at(9, 12) },
  { id: 'c3', text: '@อร ทิพย์ ช่วยดูถ้อยคำในไฟล์ขอบเขต', author: ME, timeStamp: at(9, 20) },
  { id: 'c4', text: 'เปิดแฟ้มแล้ว ยังไม่มีรูปหน้าปก', author: TEAM[2], timeStamp: at(9, 28) },
  { id: 'c5', text: 'รูปจะตามภายในวันนี้', author: TEAM[0], timeStamp: at(9, 41) },
];

const PROMPTS: PromptModel[] = [
  {
    prompt: 'คำขอ R-204 ค้างที่ขั้นตอนไหน',
    response: 'รอรูปหน้าปกจากมาลา ศรีสุข และรออร ทิพย์ตรวจถ้อยคำขอบเขต กันต์นัดตรวจช่วงบ่าย',
  },
];

const SUGGESTIONS = ['สรุปสถานะคำขอ R-204', 'ใครรับผิดชอบเอกสารแนบ', 'ร่างข้อความทวงรูปหน้าปก'];

@Component({
  selector: 'app-showcase-assist-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionCardComponent, SfChatUiComponent, SfAiAssistViewComponent],
  template: `
    <div class="assist-split">
      <app-section-card title="แชททีม" subtitle="คำขอ R-204 ที่เปิดอยู่" badge="กำลังคุย" badgeTone="info">
        <app-sf-chat-ui
          [user]="me"
          [messages]="history"
          [mentionUsers]="team"
          headerText="คำขอ R-204"
          placeholder="พิมพ์ถึงทีม ใช้ @ เพื่อกล่าวถึง"
          height="520px"
          timeStampFormat="dd/MM HH:mm"
          [showTimeBreak]="true"
          [autoScrollToBottom]="true"
          [enableAttachments]="true"
          [attachmentSettings]="chatAttachments"
          (messageSend)="onSend()"
          (beforeAttachmentUpload)="keepOffline($event)"
        />
      </app-section-card>

      <app-section-card title="ผู้ช่วยของคำขอ" subtitle="คำตอบจำลองสำหรับรายการที่เปิดอยู่" badge="ออฟไลน์" glowTone="ai">
        <div class="request-owner">
          <img [src]="portrait" [alt]="requester.name" width="28" height="28" />
          <span>ผู้เปิดคำขอ {{ requester.name }} · {{ requester.team }}</span>
        </div>
        <app-sf-ai-assistview
          [prompts]="prompts"
          [promptSuggestions]="suggestions"
          promptSuggestionsHeader="เกี่ยวกับคำขอที่เปิดอยู่"
          promptPlaceholder="ถามเรื่องขอบเขต กำหนดส่ง หรือผู้รับผิดชอบ"
          [assist]="stream"
          height="520px"
          [enableAttachments]="true"
          [attachmentSettings]="assistAttachments"
          (beforeAttachmentUpload)="keepOffline($event)"
        />
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .assist-split {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-3-5);
      align-items: start;
    }
    .request-owner {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-2-5);
      font-size: var(--text-sm);
    }
    .request-owner img {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      object-fit: cover;
    }
    @media (max-width: 900px) {
      .assist-split { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseAssistScreen {
  private readonly ai = inject(SfAiMockService);
  private readonly chat = viewChild(SfChatUiComponent);
  private replyTimer = 0;

  protected readonly requester = SHOWCASE_PEOPLE[0];
  protected readonly portrait = PORTRAIT;
  protected readonly me = ME;
  protected readonly team = TEAM;
  protected readonly history = HISTORY;
  protected readonly prompts = PROMPTS;
  protected readonly suggestions = SUGGESTIONS;
  protected readonly stream = (prompt: string) => this.ai.stream(prompt);
  protected readonly chatAttachments = {
    saveUrl: '',
    removeUrl: '',
    allowedFileTypes: '.png,.pdf,.txt',
    maxFileSize: 512000,
  };
  protected readonly assistAttachments = {
    saveUrl: '',
    removeUrl: '',
    allowedFileTypes: '.png,.pdf,.txt',
    maxFileSize: 512000,
    maximumCount: 3,
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.replyTimer));
  }

  protected onSend(): void {
    clearTimeout(this.replyTimer);
    this.replyTimer = setTimeout(() => {
      this.chat()?.addMessage({
        text: 'รับทราบ จะอัปเดตในคำขอ R-204',
        author: TEAM[0],
        timeStamp: new Date(),
      });
    }, 500);
  }

  protected keepOffline(args: { cancel?: boolean }): void {
    args.cancel = true;
  }
}

function at(hour: number, minute: number): Date {
  return new Date(2026, 11, 11, hour, minute);
}
