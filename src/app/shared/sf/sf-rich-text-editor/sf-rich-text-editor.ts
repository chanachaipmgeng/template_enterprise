import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  InjectionToken,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MentionModule } from '@syncfusion/ej2-angular-dropdowns';
import {
  AudioService,
  type ChangeEventArgs,
  CountService,
  EmojiPickerService,
  HtmlEditorService,
  ImageService,
  LinkService,
  MarkdownEditorService,
  PasteCleanupService,
  QuickToolbarService,
  RichTextEditorComponent,
  type RichTextEditorModel,
  RichTextEditorModule,
  SlashMenuService,
  TableService,
  ToolbarService,
  ToolbarType,
  type ToolbarSettingsModel,
  VideoService,
} from '@syncfusion/ej2-angular-richtexteditor';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { registerEditorThai } from '../sf-editor-l10n';
import { applyUnboundOptions } from '../sf-options';

registerEditorThai();

export type { RichTextEditorModel };
export type SfRteToolbarPreset = 'basic' | 'full';

export interface SfRteMention {
  text: string;
}

export const SF_RTE_BASIC_TOOLBAR = [
  'Bold',
  'Italic',
  'Underline',
  '|',
  'OrderedList',
  'UnorderedList',
  '|',
  'Undo',
  'Redo',
] as const;

export const SF_RTE_FULL_TOOLBAR = [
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
  '|',
  'CreateLink',
  'Image',
  'CreateTable',
  'Audio',
  'Video',
  '|',
  'SourceCode',
  '|',
  'Undo',
  'Redo',
] as const;

export const SF_RTE_TOOLBAR_PROVIDERS = [ToolbarService];
export const SF_RTE_INSERT_PROVIDERS = [
  LinkService,
  ImageService,
  TableService,
  AudioService,
  VideoService,
];
export const SF_RTE_PASTE_PROVIDERS = [PasteCleanupService];
export const SF_RTE_SOURCE_PROVIDERS = [HtmlEditorService];
export const SF_RTE_COUNT_PROVIDERS = [CountService];
export const SF_RTE_QUICK_TOOLBAR_PROVIDERS = [QuickToolbarService];
export const SF_RTE_EMOJI_PROVIDERS = [EmojiPickerService];
export const SF_RTE_SLASH_PROVIDERS = [SlashMenuService];
export const SF_RTE_MARKDOWN_PROVIDERS = [MarkdownEditorService];

/** Opt-in set for the catalog rich text demo. Screens pick the slices they need. */
export const SF_RTE_FULL_PROVIDERS = [
  ...SF_RTE_TOOLBAR_PROVIDERS,
  ...SF_RTE_INSERT_PROVIDERS,
  ...SF_RTE_PASTE_PROVIDERS,
  ...SF_RTE_SOURCE_PROVIDERS,
  ...SF_RTE_COUNT_PROVIDERS,
  ...SF_RTE_QUICK_TOOLBAR_PROVIDERS,
  ...SF_RTE_EMOJI_PROVIDERS,
  ...SF_RTE_SLASH_PROVIDERS,
];

const BOUND = [
  'value',
  'placeholder',
  'height',
  'readonly',
  'showCharCount',
  'enableHtmlSanitizer',
  'editorMode',
  'toolbarSettings',
  'pasteCleanupSettings',
  'quickToolbarSettings',
  'iframeSettings',
  'insertImageSettings',
  'insertAudioSettings',
  'insertVideoSettings',
] as const;

let nextRteId = 1;

@Component({
  selector: 'app-sf-rich-text-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RichTextEditorModule, MentionModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-richtexteditor
        #rte
        [id]="editorId"
        [value]="resolvedValue()"
        [placeholder]="resolvedPlaceholder()"
        [height]="resolvedHeight()"
        [readonly]="resolvedReadonly()"
        [editorMode]="resolvedMode()"
        [showCharCount]="resolvedCount()"
        [enableHtmlSanitizer]="resolvedSanitize()"
        [toolbarSettings]="toolbarSettings()"
        [pasteCleanupSettings]="pasteSettings()"
        [quickToolbarSettings]="quickSettings()"
        [iframeSettings]="iframeSettings()"
        [insertImageSettings]="imageSettings()"
        [insertAudioSettings]="audioSettings()"
        [insertVideoSettings]="videoSettings()"
        (created)="onCreated()"
        (change)="onChange($event)"
      />
      @if (showMention()) {
        <ejs-mention
          [target]="mentionTarget"
          [dataSource]="mentionNames()"
          [mentionChar]="mentionChar()"
        />
      }
    </app-motion-wrapper>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class SfRichTextEditorComponent {
  private readonly rte = viewChild<RichTextEditorComponent>('rte');
  private readonly ready = signal(false);

  readonly value = input('');
  readonly placeholder = input('');
  readonly height = input('280px');
  readonly preset = input<SfRteToolbarPreset>('basic');
  readonly readonly = input(false);
  readonly showCharCount = input(false);
  readonly enableHtmlSanitizer = input(true);
  readonly iframe = input(false);
  readonly mentions = input<readonly SfRteMention[]>([]);
  readonly mentionChar = input('@');
  readonly motion = input<MotionInput>('none');
  /** Any RichTextEditor property. Wins over the matching first-class input. */
  readonly options = input<Partial<RichTextEditorModel>>({});
  readonly valueChange = output<string>();

  protected readonly editorId = `sf-rte-${nextRteId++}`;
  protected readonly mentionTarget = `#${this.editorId}_rte-edit-view`;

  protected readonly resolvedValue = computed(() => this.options().value ?? this.value());
  protected readonly resolvedPlaceholder = computed(
    () => this.options().placeholder ?? this.placeholder(),
  );
  protected readonly resolvedHeight = computed(() => {
    const height = this.options().height;
    return height == null ? this.height() : String(height);
  });
  protected readonly resolvedReadonly = computed(() => this.options().readonly ?? this.readonly());
  protected readonly resolvedCount = computed(
    () => this.options().showCharCount ?? this.showCharCount(),
  );
  protected readonly resolvedSanitize = computed(
    () => this.options().enableHtmlSanitizer ?? this.enableHtmlSanitizer(),
  );
  protected readonly resolvedMode = computed(() => this.options().editorMode ?? 'HTML');
  protected readonly toolbarSettings = computed<ToolbarSettingsModel>(() => {
    const custom = this.options().toolbarSettings;
    if (custom) return custom;
    const items = this.preset() === 'full' ? [...SF_RTE_FULL_TOOLBAR] : [...SF_RTE_BASIC_TOOLBAR];
    return { enable: true, type: ToolbarType.Expand, items };
  });
  protected readonly pasteSettings = computed(() => this.options().pasteCleanupSettings ?? {});
  /** The quick toolbar needs `SF_RTE_QUICK_TOOLBAR_PROVIDERS`; without them Syncfusion logs a missing-module warning, so it stays off. */
  private readonly hasQuickToolbar = inject(QuickToolbarService.provide as InjectionToken<unknown>, { optional: true }) !== null;
  protected readonly quickSettings = computed(
    () => this.options().quickToolbarSettings ?? { enable: this.hasQuickToolbar },
  );
  protected readonly iframeSettings = computed(
    () => this.options().iframeSettings ?? { enable: this.iframe() },
  );
  protected readonly imageSettings = computed(
    () => this.options().insertImageSettings ?? { saveFormat: 'Base64' as const },
  );
  protected readonly audioSettings = computed(
    () => this.options().insertAudioSettings ?? { saveFormat: 'Base64' as const },
  );
  protected readonly videoSettings = computed(
    () => this.options().insertVideoSettings ?? { saveFormat: 'Base64' as const },
  );
  protected readonly mentionNames = computed(() => this.mentions().map((item) => item.text));
  protected readonly showMention = computed(
    () =>
      this.ready() &&
      this.resolvedMode() === 'HTML' &&
      !this.iframe() &&
      this.mentionNames().length > 0,
  );

  constructor() {
    effect(() => {
      const editor = this.rte();
      if (!this.ready() || !editor) return;
      applyUnboundOptions(editor, this.options(), BOUND);
    });
  }

  /** Underlying control, used by the markdown wrapper to reach `formatter`. */
  richTextEditor(): RichTextEditorComponent | undefined {
    return this.rte();
  }

  protected onCreated(): void {
    this.ready.set(true);
  }

  protected onChange(event: ChangeEventArgs): void {
    this.valueChange.emit(event?.value ?? '');
  }
}
