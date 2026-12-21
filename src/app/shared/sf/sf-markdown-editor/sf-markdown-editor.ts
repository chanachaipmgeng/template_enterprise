import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { SanitizeHtmlHelper } from '@syncfusion/ej2-base';
import { MarkdownConverter } from '@syncfusion/ej2-markdown-converter';
import {
  ImageService,
  LinkService,
  type RichTextEditorModel,
  TableService,
  ToolbarService,
  ToolbarType,
} from '@syncfusion/ej2-angular-richtexteditor';
import { MotionInput } from '../../motion/motion-wrapper';
import { registerEditorThai } from '../sf-editor-l10n';
import {
  SF_RTE_MARKDOWN_PROVIDERS,
  SfRichTextEditorComponent,
} from '../sf-rich-text-editor/sf-rich-text-editor';

registerEditorThai();

/**
 * Toolbar services for markdown editing. `SF_RTE_MARKDOWN_PROVIDERS` (MarkdownEditorService)
 * is registered on this wrapper because markdown mode does nothing without it.
 * 32.2.9 has no separate MarkdownEditor component. `editorMode: 'Markdown'` is the API.
 * Preview and ViewSide toolbar items do not open a live split in this version, so the
 * split pane uses `MarkdownConverter.toHtml`.
 */
export const SF_MARKDOWN_TOOLBAR_PROVIDERS = [
  ToolbarService,
  LinkService,
  ImageService,
  TableService,
];

export const SF_MARKDOWN_TOOLBAR = [
  'Bold',
  'Italic',
  'StrikeThrough',
  '|',
  'Formats',
  'OrderedList',
  'UnorderedList',
  '|',
  'CreateLink',
  'Image',
  'CreateTable',
  '|',
  'Undo',
  'Redo',
] as const;

@Component({
  selector: 'app-sf-markdown-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRichTextEditorComponent],
  providers: [...SF_RTE_MARKDOWN_PROVIDERS],
  template: `
    <div class="sf-md" [class.sf-md--split]="resolvedSplit()">
      <app-sf-rich-text-editor
        [value]="resolvedValue()"
        [placeholder]="resolvedPlaceholder()"
        [height]="resolvedHeight()"
        [readonly]="resolvedReadonly()"
        [motion]="motion()"
        [options]="editorOptions()"
        (valueChange)="onValue($event)"
      />
      @if (resolvedSplit()) {
        <section class="sf-md__preview" [attr.aria-label]="previewLabel() || 'preview'">
          @if (previewLabel()) {
            <p class="sf-md__label">{{ previewLabel() }}</p>
          }
          <div class="sf-md__html" [innerHTML]="previewHtml()"></div>
        </section>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
    .sf-md {
      display: grid;
      gap: var(--space-3);
    }
    .sf-md--split {
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    }
    .sf-md__preview {
      min-height: 280px;
      padding: var(--space-3);
      overflow: auto;
      border: 1px solid var(--border-glass, #d7dbe7);
      border-radius: var(--radius-sm);
      background: var(--surface, transparent);
    }
    .sf-md__label {
      margin: 0 0 var(--space-2);
      font-size: var(--text-sm);
      font-weight: 700;
      color: var(--muted, #5c6578);
    }
    :host ::ng-deep .sf-md__html :is(h1, h2, h3) {
      margin: 0 0 var(--space-2);
    }
    :host ::ng-deep .sf-md__html p {
      margin: 0 0 var(--space-2);
    }
    :host ::ng-deep .sf-md__html ul,
    :host ::ng-deep .sf-md__html ol {
      margin: 0 0 var(--space-2);
      padding-left: 1.2rem;
    }
    :host ::ng-deep .sf-md__html table {
      width: 100%;
      border-collapse: collapse;
    }
    :host ::ng-deep .sf-md__html td,
    :host ::ng-deep .sf-md__html th {
      border: 1px solid var(--border-glass, #d7dbe7);
      padding: var(--space-1) var(--space-2);
    }
    @media (max-width: 800px) {
      .sf-md--split {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class SfMarkdownEditorComponent {
  private readonly rteHost = viewChild(SfRichTextEditorComponent);
  private readonly typed = signal<string | null>(null);
  private readonly previewHtml = signal('');

  readonly value = input('');
  readonly placeholder = input('');
  readonly height = input('320px');
  readonly readonly = input(false);
  readonly splitPreview = input(false);
  readonly previewLabel = input('');
  readonly motion = input<MotionInput>('none');
  /**
   * Rich text options forwarded to the editor. `editorMode` stays Markdown
   * even when options set another mode.
   */
  readonly options = input<Partial<RichTextEditorModel>>({});
  readonly valueChange = output<string>();

  protected readonly resolvedValue = computed(() => this.options().value ?? this.value());
  protected readonly resolvedPlaceholder = computed(
    () => this.options().placeholder ?? this.placeholder(),
  );
  protected readonly resolvedHeight = computed(() => {
    const height = this.options().height;
    return height == null ? this.height() : String(height);
  });
  protected readonly resolvedReadonly = computed(() => this.options().readonly ?? this.readonly());
  protected readonly resolvedSplit = computed(() => this.splitPreview());
  protected readonly live = computed(() => this.typed() ?? this.resolvedValue());
  protected readonly editorOptions = computed<Partial<RichTextEditorModel>>(() => {
    const custom = this.options();
    const items = custom.toolbarSettings?.items ?? [...SF_MARKDOWN_TOOLBAR];
    return {
      ...custom,
      editorMode: 'Markdown',
      height: this.resolvedHeight(),
      placeholder: this.resolvedPlaceholder(),
      readonly: this.resolvedReadonly(),
      toolbarSettings: { enable: true, type: ToolbarType.Expand, ...custom.toolbarSettings, items },
    };
  });

  constructor() {
    effect(() => {
      const markdown = this.live();
      if (!this.resolvedSplit()) {
        this.previewHtml.set('');
        return;
      }
      const rendered = MarkdownConverter.toHtml(markdown);
      if (typeof rendered === 'string') {
        this.previewHtml.set(SanitizeHtmlHelper.sanitize(rendered));
        return;
      }
      void rendered.then((html) => {
        if (this.live() !== markdown) return;
        this.previewHtml.set(SanitizeHtmlHelper.sanitize(html));
      });
    });
  }

  /** Markdown formatter installed by MarkdownEditorService, once the editor has rendered. */
  formatter(): RichTextEditorModel['formatter'] | null {
    return this.rteHost()?.richTextEditor()?.formatter ?? null;
  }

  protected onValue(next: string): void {
    this.typed.set(next);
    this.valueChange.emit(next);
  }
}
