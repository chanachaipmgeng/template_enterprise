import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import {
  SmartTextAreaComponent,
  SmartTextAreaModule,
  type SmartTextAreaModel,
} from '@syncfusion/ej2-angular-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { type SfAiChatSettings } from '../sf-ai-mock/sf-ai-mock';
import { bindSfOptions, sfOption } from '../sf-options';

export type SfSmartSuggestHandler = (settings: SfAiChatSettings) => Promise<string>;
export type SfSmartSuggestMode = 'Enable' | 'Disable' | 'None';
export type SfFloatLabelType = 'Never' | 'Always' | 'Auto';
export type SfTextAreaResize = 'Vertical' | 'Horizontal' | 'Both' | 'None';
export type SfSmartTextAreaOptions = Partial<SmartTextAreaModel>;

const SKIP = [
  'value',
  'userRole',
  'UserPhrases',
  'aiSuggestionHandler',
  'showSuggestionOnPopup',
  'floatLabelType',
  'placeholder',
  'rows',
  'resizeMode',
  'width',
] as const;

@Component({
  selector: 'app-sf-smart-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SmartTextAreaModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-smarttextarea
        [value]="value()"
        [userRole]="resolvedRole()"
        [UserPhrases]="resolvedPhrases()"
        [aiSuggestionHandler]="resolvedHandler()"
        [showSuggestionOnPopup]="resolvedPopup()"
        [floatLabelType]="resolvedFloat()"
        [placeholder]="resolvedPlaceholder()"
        [rows]="resolvedRows()"
        [resizeMode]="resolvedResize()"
        [width]="resolvedWidth()"
        (valueChange)="onValue($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfSmartTextAreaComponent {
  private readonly area = viewChild(SmartTextAreaComponent);

  readonly value = model('');
  readonly userRole = input('');
  readonly userPhrases = input<readonly string[]>([]);
  /** Assign `SfAiMockService.smartSuggestHandler`. Replies must start with `OK:[`. */
  readonly aiSuggestionHandler = input<SfSmartSuggestHandler | null>(null);
  readonly showSuggestionOnPopup = input<SfSmartSuggestMode>('None');
  readonly floatLabelType = input<SfFloatLabelType>('Auto');
  readonly placeholder = input('');
  readonly rows = input(4);
  readonly resizeMode = input<SfTextAreaResize>('Vertical');
  readonly width = input('100%');
  readonly options = input<SfSmartTextAreaOptions>({});
  readonly motion = input<MotionInput>('none');

  protected readonly resolvedRole = computed(() => sfOption(this.options(), 'userRole', this.userRole()));
  protected readonly resolvedPhrases = computed(() => [
    ...(sfOption(this.options(), 'UserPhrases', this.userPhrases()) ?? []),
  ]);
  protected readonly resolvedPopup = computed(() =>
    sfOption(this.options(), 'showSuggestionOnPopup', this.showSuggestionOnPopup()),
  );
  protected readonly resolvedFloat = computed(() =>
    sfOption(this.options(), 'floatLabelType', this.floatLabelType()),
  );
  protected readonly resolvedPlaceholder = computed(() =>
    sfOption(this.options(), 'placeholder', this.placeholder()),
  );
  protected readonly resolvedRows = computed(() => sfOption(this.options(), 'rows', this.rows()));
  protected readonly resolvedResize = computed(() => sfOption(this.options(), 'resizeMode', this.resizeMode()));
  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', this.width()));
  protected readonly resolvedHandler = computed(() => {
    const fromOptions = this.options().aiSuggestionHandler;
    if (typeof fromOptions === 'function') return fromOptions;
    return this.aiSuggestionHandler() ?? emptySuggest;
  });

  constructor() {
    bindSfOptions(this.area, this.options, SKIP);
  }

  protected onValue(next: string): void {
    if (next !== this.value()) this.value.set(next ?? '');
  }
}

function emptySuggest(): Promise<string> {
  return Promise.resolve('NO_PREDICTION');
}
