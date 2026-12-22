import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, output, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import {
  AIAssistViewComponent,
  AIAssistViewModule,
  type AIAssistViewModel,
  type AssistViewModel,
  type AttachmentSettingsModel,
  type PromptModel,
  type PromptRequestEventArgs,
  type PromptToolbarSettingsModel,
  type ResponseToolbarSettingsModel,
  type StopRespondingEventArgs,
  type ToolbarSettingsModel,
} from '@syncfusion/ej2-angular-interactive-chat';
import { type BeforeUploadEventArgs } from '@syncfusion/ej2-inputs';
import { escapeHtml } from '../../../core/escape';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { type SfAiStreamChunk } from '../sf-ai-mock/sf-ai-mock';
import { bindSfOptions, sfOption } from '../sf-options';

export type SfAiAssistStream = (prompt: string) => Observable<SfAiStreamChunk>;

export type SfAiAssistViewOptions = Partial<AIAssistViewModel>;

const EMPTY_TOOLBAR: ToolbarSettingsModel = { items: [] };
const EMPTY_PROMPT_TOOLBAR: PromptToolbarSettingsModel = { items: [] };
const EMPTY_ATTACHMENTS: AttachmentSettingsModel = {
  saveUrl: '',
  removeUrl: '',
  allowedFileTypes: '',
  maxFileSize: 2000000,
  maximumCount: 10,
};

const SKIP = [
  'prompts',
  'promptSuggestions',
  'promptSuggestionsHeader',
  'promptPlaceholder',
  'height',
  'width',
  'showHeader',
  'toolbarSettings',
  'promptToolbarSettings',
  'responseToolbarSettings',
  'views',
  'enableAttachments',
  'attachmentSettings',
  'bannerTemplate',
  'promptItemTemplate',
  'responseItemTemplate',
  'cssClass',
  'promptRequest',
  'stopRespondingClick',
  'beforeAttachmentUpload',
] as const;

@Component({
  selector: 'app-sf-ai-assistview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AIAssistViewModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-aiassistview
        [prompts]="resolvedPrompts()"
        [promptSuggestions]="resolvedSuggestions()"
        [promptSuggestionsHeader]="resolvedSuggestionsHeader()"
        [promptPlaceholder]="resolvedPlaceholder()"
        [height]="resolvedHeight()"
        [width]="resolvedWidth()"
        [showHeader]="resolvedShowHeader()"
        [toolbarSettings]="resolvedToolbar()"
        [promptToolbarSettings]="resolvedPromptToolbar()"
        [responseToolbarSettings]="resolvedResponseToolbar()"
        [views]="resolvedViews()"
        [enableAttachments]="resolvedAttachments()"
        [attachmentSettings]="resolvedAttachmentSettings()"
        [bannerTemplate]="resolvedBanner()"
        [promptItemTemplate]="resolvedPromptTemplate()"
        [responseItemTemplate]="resolvedResponseTemplate()"
        [cssClass]="resolvedCssClass()"
        (promptRequest)="onPromptRequest($event)"
        (stopRespondingClick)="onStop($event)"
        (beforeAttachmentUpload)="beforeAttachmentUpload.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfAiAssistViewComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly view = viewChild(AIAssistViewComponent);
  private streamSub: Subscription | null = null;

  readonly prompts = input<PromptModel[]>([]);
  readonly promptSuggestions = input<string[]>([]);
  readonly promptSuggestionsHeader = input('');
  readonly promptPlaceholder = input('พิมพ์คำถาม');
  readonly height = input<string | number>('420px');
  readonly width = input<string | number>('100%');
  readonly showHeader = input(true);
  readonly toolbarSettings = input<ToolbarSettingsModel | null>(null);
  readonly promptToolbarSettings = input<PromptToolbarSettingsModel | null>(null);
  readonly responseToolbarSettings = input<ResponseToolbarSettingsModel | null>(null);
  readonly views = input<AssistViewModel[]>([]);
  readonly enableAttachments = input(false);
  readonly attachmentSettings = input<AttachmentSettingsModel | null>(null);
  readonly bannerTemplate = input('');
  readonly promptItemTemplate = input('');
  readonly responseItemTemplate = input('');
  readonly cssClass = input('');
  /**
   * When set, each prompt is streamed with `addPromptResponse(chunk.text, chunk.final)`.
   * Pass `SfAiMockService.stream` for the offline demo.
   */
  readonly assist = input<SfAiAssistStream | null>(null);
  readonly options = input<SfAiAssistViewOptions>({});
  readonly motion = input<MotionInput>('none');

  readonly promptRequest = output<PromptRequestEventArgs>();
  readonly stopResponding = output<StopRespondingEventArgs>();
  readonly beforeAttachmentUpload = output<BeforeUploadEventArgs>();

  protected readonly resolvedPrompts = computed(() => sfOption(this.options(), 'prompts', this.prompts()));
  protected readonly resolvedSuggestions = computed(() =>
    sfOption(this.options(), 'promptSuggestions', this.promptSuggestions()),
  );
  protected readonly resolvedSuggestionsHeader = computed(() =>
    sfOption(this.options(), 'promptSuggestionsHeader', this.promptSuggestionsHeader()),
  );
  protected readonly resolvedPlaceholder = computed(() =>
    sfOption(this.options(), 'promptPlaceholder', this.promptPlaceholder()),
  );
  protected readonly resolvedHeight = computed(() => sfOption(this.options(), 'height', this.height()));
  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', this.width()));
  protected readonly resolvedShowHeader = computed(() => sfOption(this.options(), 'showHeader', this.showHeader()));
  protected readonly resolvedToolbar = computed(
    () => sfOption(this.options(), 'toolbarSettings', this.toolbarSettings()) ?? EMPTY_TOOLBAR,
  );
  protected readonly resolvedPromptToolbar = computed(
    () => sfOption(this.options(), 'promptToolbarSettings', this.promptToolbarSettings()) ?? EMPTY_PROMPT_TOOLBAR,
  );
  protected readonly resolvedResponseToolbar = computed(
    () => sfOption(this.options(), 'responseToolbarSettings', this.responseToolbarSettings()) ?? { items: [] },
  );
  protected readonly resolvedViews = computed(() => sfOption(this.options(), 'views', this.views()));
  protected readonly resolvedAttachments = computed(() =>
    sfOption(this.options(), 'enableAttachments', this.enableAttachments()),
  );
  protected readonly resolvedAttachmentSettings = computed(
    () => sfOption(this.options(), 'attachmentSettings', this.attachmentSettings()) ?? EMPTY_ATTACHMENTS,
  );
  protected readonly resolvedBanner = computed(() => sfOption(this.options(), 'bannerTemplate', this.bannerTemplate()));
  protected readonly resolvedPromptTemplate = computed(() =>
    sfOption(this.options(), 'promptItemTemplate', this.promptItemTemplate()),
  );
  protected readonly resolvedResponseTemplate = computed(() =>
    sfOption(this.options(), 'responseItemTemplate', this.responseItemTemplate()),
  );
  protected readonly resolvedCssClass = computed(() => sfOption(this.options(), 'cssClass', this.cssClass()));

  constructor() {
    bindSfOptions(this.view, this.options, SKIP);
    this.destroyRef.onDestroy(() => this.streamSub?.unsubscribe());
  }

  addPromptResponse(text: string, final = false): void {
    this.view()?.addPromptResponse(text, final);
  }

  executePrompt(prompt: string): void {
    this.view()?.executePrompt(prompt);
  }

  protected onPromptRequest(args: PromptRequestEventArgs): void {
    this.promptRequest.emit(args);
    if (args.cancel) return;
    const assist = this.assist();
    if (!assist) return;
    this.streamSub?.unsubscribe();
    this.streamSub = assist(args.prompt ?? '')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((chunk) => this.addPromptResponse(responseHtml(chunk.text), chunk.final));
  }

  protected onStop(args: StopRespondingEventArgs): void {
    this.streamSub?.unsubscribe();
    this.streamSub = null;
    this.stopResponding.emit(args);
  }
}

/** Escapes the text, then turns line breaks into `<br>` because the AssistView renders the reply as HTML. */
function responseHtml(value: string): string {
  return escapeHtml(value).replaceAll('\n', '<br>');
}
