import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import {
  ChatUIComponent,
  ChatUIModule,
  type ChatUIModel,
  type FileAttachmentSettingsModel,
  type MentionSelectEventArgs,
  type MessageModel,
  type MessageSendEventArgs,
  type MessageToolbarSettingsModel,
  type TypingEventArgs,
  type UserModel,
} from '@syncfusion/ej2-angular-interactive-chat';
import { type BeforeUploadEventArgs } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindSfOptions, sfOption } from '../sf-options';

export type SfChatUiOptions = Partial<ChatUIModel>;

/** Reply, copy, and delete. Syncfusion matches these icon classes to the built-in actions. */
export const SF_CHAT_MESSAGE_TOOLBAR: MessageToolbarSettingsModel = {
  items: [
    { iconCss: 'e-icons e-chat-copy', tooltip: 'คัดลอก' },
    { iconCss: 'e-icons e-chat-reply', tooltip: 'ตอบกลับ' },
    { iconCss: 'e-icons e-chat-trash', tooltip: 'ลบ' },
  ],
};

const EMPTY_USER: UserModel = { id: 'me', user: 'คุณ' };
const EMPTY_ATTACHMENTS: FileAttachmentSettingsModel = {
  saveUrl: '',
  removeUrl: '',
  allowedFileTypes: '',
  maxFileSize: 30000000,
};

const SKIP = [
  'user',
  'messages',
  'typingUsers',
  'headerText',
  'placeholder',
  'height',
  'width',
  'showHeader',
  'showTimeStamp',
  'showTimeBreak',
  'timeStampFormat',
  'autoScrollToBottom',
  'loadOnDemand',
  'mentionUsers',
  'mentionTriggerChar',
  'messageToolbarSettings',
  'enableAttachments',
  'attachmentSettings',
  'emptyChatTemplate',
  'messageTemplate',
  'cssClass',
  'messageSend',
  'userTyping',
  'mentionSelect',
  'beforeAttachmentUpload',
] as const;

@Component({
  selector: 'app-sf-chat-ui',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatUIModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-chatui
        [user]="resolvedUser()"
        [messages]="resolvedMessages()"
        [typingUsers]="resolvedTyping()"
        [headerText]="resolvedHeader()"
        [placeholder]="resolvedPlaceholder()"
        [height]="resolvedHeight()"
        [width]="resolvedWidth()"
        [showHeader]="resolvedShowHeader()"
        [showTimeStamp]="resolvedTimeStamp()"
        [showTimeBreak]="resolvedTimeBreak()"
        [timeStampFormat]="resolvedTimeFormat()"
        [autoScrollToBottom]="resolvedAutoScroll()"
        [loadOnDemand]="resolvedLoadOnDemand()"
        [mentionUsers]="resolvedMentions()"
        [mentionTriggerChar]="resolvedMentionChar()"
        [messageToolbarSettings]="resolvedToolbar()"
        [enableAttachments]="resolvedAttachments()"
        [attachmentSettings]="resolvedAttachmentSettings()"
        [emptyChatTemplate]="resolvedEmpty()"
        [messageTemplate]="resolvedMessageTemplate()"
        [cssClass]="resolvedCssClass()"
        (messageSend)="messageSend.emit($event)"
        (userTyping)="userTyping.emit($event)"
        (mentionSelect)="mentionSelect.emit($event)"
        (beforeAttachmentUpload)="beforeAttachmentUpload.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfChatUiComponent {
  private readonly chat = viewChild(ChatUIComponent);

  readonly user = input<UserModel>(EMPTY_USER);
  readonly messages = input<MessageModel[]>([]);
  readonly typingUsers = input<UserModel[]>([]);
  readonly headerText = input('แชท');
  readonly placeholder = input('พิมพ์ข้อความ');
  readonly height = input<string | number>('460px');
  readonly width = input<string | number>('100%');
  readonly showHeader = input(true);
  readonly showTimeStamp = input(true);
  readonly showTimeBreak = input(false);
  readonly timeStampFormat = input('dd/MM/yyyy hh:mm a');
  readonly autoScrollToBottom = input(false);
  readonly loadOnDemand = input(false);
  readonly mentionUsers = input<UserModel[]>([]);
  readonly mentionTriggerChar = input('@');
  readonly messageToolbarSettings = input<MessageToolbarSettingsModel | null>(null);
  readonly enableAttachments = input(false);
  readonly attachmentSettings = input<FileAttachmentSettingsModel | null>(null);
  readonly emptyChatTemplate = input('');
  readonly messageTemplate = input('');
  readonly cssClass = input('');
  readonly options = input<SfChatUiOptions>({});
  readonly motion = input<MotionInput>('none');

  readonly messageSend = output<MessageSendEventArgs>();
  readonly userTyping = output<TypingEventArgs>();
  readonly mentionSelect = output<MentionSelectEventArgs>();
  readonly beforeAttachmentUpload = output<BeforeUploadEventArgs>();

  protected readonly resolvedUser = computed(() => sfOption(this.options(), 'user', this.user()) ?? EMPTY_USER);
  protected readonly resolvedMessages = computed(() => sfOption(this.options(), 'messages', this.messages()) ?? []);
  protected readonly resolvedTyping = computed(() => sfOption(this.options(), 'typingUsers', this.typingUsers()) ?? []);
  protected readonly resolvedHeader = computed(() => sfOption(this.options(), 'headerText', this.headerText()));
  protected readonly resolvedPlaceholder = computed(() => sfOption(this.options(), 'placeholder', this.placeholder()));
  protected readonly resolvedHeight = computed(() => sfOption(this.options(), 'height', this.height()));
  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', this.width()));
  protected readonly resolvedShowHeader = computed(() => sfOption(this.options(), 'showHeader', this.showHeader()));
  protected readonly resolvedTimeStamp = computed(() => sfOption(this.options(), 'showTimeStamp', this.showTimeStamp()));
  protected readonly resolvedTimeBreak = computed(() => sfOption(this.options(), 'showTimeBreak', this.showTimeBreak()));
  protected readonly resolvedTimeFormat = computed(() =>
    sfOption(this.options(), 'timeStampFormat', this.timeStampFormat()),
  );
  protected readonly resolvedAutoScroll = computed(() =>
    sfOption(this.options(), 'autoScrollToBottom', this.autoScrollToBottom()),
  );
  protected readonly resolvedLoadOnDemand = computed(() =>
    sfOption(this.options(), 'loadOnDemand', this.loadOnDemand()),
  );
  protected readonly resolvedMentions = computed(() => sfOption(this.options(), 'mentionUsers', this.mentionUsers()) ?? []);
  protected readonly resolvedMentionChar = computed(() =>
    sfOption(this.options(), 'mentionTriggerChar', this.mentionTriggerChar()),
  );
  protected readonly resolvedToolbar = computed(
    () => sfOption(this.options(), 'messageToolbarSettings', this.messageToolbarSettings()) ?? SF_CHAT_MESSAGE_TOOLBAR,
  );
  protected readonly resolvedAttachments = computed(() =>
    sfOption(this.options(), 'enableAttachments', this.enableAttachments()),
  );
  protected readonly resolvedAttachmentSettings = computed(
    () => sfOption(this.options(), 'attachmentSettings', this.attachmentSettings()) ?? EMPTY_ATTACHMENTS,
  );
  protected readonly resolvedEmpty = computed(() =>
    sfOption(this.options(), 'emptyChatTemplate', this.emptyChatTemplate()),
  );
  protected readonly resolvedMessageTemplate = computed(() =>
    sfOption(this.options(), 'messageTemplate', this.messageTemplate()),
  );
  protected readonly resolvedCssClass = computed(() => sfOption(this.options(), 'cssClass', this.cssClass()));

  constructor() {
    bindSfOptions(this.chat, this.options, SKIP);
  }

  addMessage(message: string | MessageModel): void {
    this.chat()?.addMessage(message);
  }

  scrollToBottom(): void {
    this.chat()?.scrollToBottom();
  }
}
