import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import { SmartPasteButtonComponent, SmartPasteButtonModule, type SmartPasteButtonModel } from '@syncfusion/ej2-angular-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { type SfAiChatSettings } from '../sf-ai-mock/sf-ai-mock';
import { bindSfOptions, sfOption } from '../sf-options';

export type SfSmartPasteHandler = (settings: SfAiChatSettings) => Promise<string>;

export interface SfSmartPasteField {
  /** Becomes the form control `name` and the `FIELD name^^^value` key. */
  name: string;
  label: string;
  /**
   * Written to `data-smartpaste-description`.
   * Syncfusion 32.2.9 reads that attribute (not `data-sf-smartpaste-description`).
   */
  description: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'date';
}

export type SfSmartPasteOptions = Partial<SmartPasteButtonModel>;

const SKIP = ['content', 'cssClass', 'iconCss', 'iconPosition', 'isPrimary', 'disabled', 'aiAssistHandler'] as const;

let pasteSeq = 0;

@Component({
  selector: 'app-sf-smart-paste',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SmartPasteButtonModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <form class="sf-smart-paste" (submit)="$event.preventDefault()">
        @for (field of fields(); track field.name) {
          <label [attr.for]="fieldId(field.name)">
            <span>{{ field.label }}</span>
            <input
              [id]="fieldId(field.name)"
              [name]="field.name"
              [type]="field.type ?? 'text'"
              [attr.data-smartpaste-description]="field.description"
              [placeholder]="field.label"
              autocomplete="off"
            />
          </label>
        }
        <ng-content />
        <button
          type="button"
          ejs-smart-paste-button
          [content]="resolvedContent()"
          [cssClass]="resolvedCssClass()"
          [iconCss]="resolvedIconCss()"
          [iconPosition]="resolvedIconPosition()"
          [isPrimary]="resolvedPrimary()"
          [disabled]="resolvedDisabled()"
          [aiAssistHandler]="resolvedHandler()"
        >{{ resolvedContent() }}</button>
      </form>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
    .sf-smart-paste { display: flex; flex-direction: column; gap: var(--space-2-5); max-width: 480px; }
    label { display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--text-sm); color: var(--ink); }
    input {
      font: inherit; color: var(--ink); background: var(--surface-glass);
      border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-2-5);
    }
  `,
})
export class SfSmartPasteComponent {
  private readonly uid = `sf-paste-${++pasteSeq}`;
  private readonly button = viewChild(SmartPasteButtonComponent);

  readonly fields = input<readonly SfSmartPasteField[]>([]);
  readonly content = input('วางอัจฉริยะ');
  readonly cssClass = input('');
  readonly iconCss = input('');
  readonly iconPosition = input<'Left' | 'Right'>('Left');
  readonly isPrimary = input(true);
  readonly disabled = input(false);
  /** Assign `SfAiMockService.smartPasteHandler` for the offline demo. */
  readonly aiAssistHandler = input<SfSmartPasteHandler | null>(null);
  readonly options = input<SfSmartPasteOptions>({});
  readonly motion = input<MotionInput>('none');

  protected readonly resolvedContent = computed(() => sfOption(this.options(), 'content', this.content()));
  protected readonly resolvedCssClass = computed(() => sfOption(this.options(), 'cssClass', this.cssClass()));
  protected readonly resolvedIconCss = computed(() => sfOption(this.options(), 'iconCss', this.iconCss()));
  protected readonly resolvedIconPosition = computed(() =>
    sfOption(this.options(), 'iconPosition', this.iconPosition()),
  );
  protected readonly resolvedPrimary = computed(() => sfOption(this.options(), 'isPrimary', this.isPrimary()));
  protected readonly resolvedDisabled = computed(() => sfOption(this.options(), 'disabled', this.disabled()));
  protected readonly resolvedHandler = computed(() => {
    const fromOptions = this.options().aiAssistHandler;
    if (typeof fromOptions === 'function') return fromOptions;
    return this.aiAssistHandler() ?? emptyPaste;
  });

  constructor() {
    bindSfOptions(this.button, this.options, SKIP);
  }

  protected fieldId(name: string): string {
    return `${this.uid}-${name}`;
  }
}

function emptyPaste(): Promise<string> {
  return Promise.resolve('');
}
