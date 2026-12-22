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
import {
  type ActionBlur,
  type EditableType,
  InPlaceEditorComponent,
  type InPlaceEditorModel,
  InPlaceEditorModule,
  type InputType,
  MultiSelectService,
  type RenderMode,
  RteService,
} from '@syncfusion/ej2-angular-inplace-editor';
import { ToolbarService } from '@syncfusion/ej2-angular-richtexteditor';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { registerEditorThai } from '../sf-editor-l10n';
import { applyUnboundOptions } from '../sf-options';

registerEditorThai();

export type { ActionBlur, EditableType, InputType, RenderMode };
export type SfInPlaceValue = NonNullable<InPlaceEditorModel['value']> | null;

/** MultiSelect inside the editor. Text, Numeric, Date, and DropDownList need none. */
export const SF_INPLACE_MULTISELECT_PROVIDERS = [MultiSelectService];
/** Rich text type. Pair with a Rich Text Editor toolbar provider on the same screen. */
export const SF_INPLACE_RTE_PROVIDERS = [RteService, ToolbarService];

const BOUND = [
  'value',
  'name',
  'mode',
  'editableOn',
  'type',
  'actionOnBlur',
  'validationRules',
  'model',
  'emptyText',
  'disabled',
  'showButtons',
  'submitOnEnter',
  'enableHtmlSanitizer',
  'cssClass',
  'primaryKey',
  'url',
] as const;

@Component({
  selector: 'app-sf-in-place-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InPlaceEditorModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-inplaceeditor
        #editor
        [value]="resolvedValue()"
        [name]="resolvedName()"
        [mode]="resolvedMode()"
        [editableOn]="resolvedEditableOn()"
        [type]="resolvedType()"
        [actionOnBlur]="resolvedActionOnBlur()"
        [validationRules]="resolvedRules()"
        [model]="resolvedModel()"
        [emptyText]="resolvedEmptyText()"
        [disabled]="resolvedDisabled()"
        [showButtons]="resolvedShowButtons()"
        [submitOnEnter]="resolvedSubmitOnEnter()"
        [enableHtmlSanitizer]="resolvedSanitize()"
        [cssClass]="resolvedCssClass()"
        (created)="onCreated()"
        (valueChange)="onValueChange($event)"
        (submitClick)="onSubmit()"
        (cancelClick)="onCancel()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 440px;
    }
  `,
})
export class SfInPlaceEditorComponent {
  private readonly editor = viewChild<InPlaceEditorComponent>('editor');
  private readonly ready = signal(false);

  readonly value = input<SfInPlaceValue>(null);
  readonly name = input('');
  readonly mode = input<RenderMode>('Popup');
  readonly editableOn = input<EditableType>('Click');
  readonly type = input<InputType>('Text');
  readonly actionOnBlur = input<ActionBlur>('Submit');
  readonly validationRules = input<InPlaceEditorModel['validationRules']>(undefined);
  readonly model = input<InPlaceEditorModel['model']>(undefined);
  readonly emptyText = input('Empty');
  readonly disabled = input(false);
  readonly showButtons = input(true);
  readonly submitOnEnter = input(true);
  readonly enableHtmlSanitizer = input(true);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  /** Any InPlaceEditor property. Wins over the matching first-class input. */
  readonly options = input<Partial<InPlaceEditorModel>>({});

  readonly valueChange = output<SfInPlaceValue>();
  readonly saved = output<SfInPlaceValue>();
  readonly cancelled = output<void>();

  protected readonly resolvedValue = computed(() => this.options().value ?? this.value());
  protected readonly resolvedName = computed(() => this.options().name ?? this.name());
  protected readonly resolvedMode = computed(() => this.options().mode ?? this.mode());
  protected readonly resolvedEditableOn = computed(
    () => this.options().editableOn ?? this.editableOn(),
  );
  protected readonly resolvedType = computed(() => this.options().type ?? this.type());
  protected readonly resolvedActionOnBlur = computed(
    () => this.options().actionOnBlur ?? this.actionOnBlur(),
  );
  protected readonly resolvedRules = computed(() =>
    this.options().validationRules !== undefined
      ? this.options().validationRules
      : this.validationRules(),
  );
  protected readonly resolvedModel = computed(() => this.options().model ?? this.model());
  protected readonly resolvedEmptyText = computed(
    () => this.options().emptyText ?? this.emptyText(),
  );
  protected readonly resolvedDisabled = computed(() => this.options().disabled ?? this.disabled());
  protected readonly resolvedShowButtons = computed(
    () => this.options().showButtons ?? this.showButtons(),
  );
  protected readonly resolvedSubmitOnEnter = computed(
    () => this.options().submitOnEnter ?? this.submitOnEnter(),
  );
  protected readonly resolvedSanitize = computed(
    () => this.options().enableHtmlSanitizer ?? this.enableHtmlSanitizer(),
  );
  protected readonly resolvedCssClass = computed(() => this.options().cssClass ?? this.cssClass());

  constructor() {
    effect(() => {
      const editor = this.editor();
      if (!this.ready() || !editor) return;
      applyUnboundOptions(editor, this.options(), BOUND);
    });
  }

  protected onCreated(): void {
    this.ready.set(true);
  }

  protected onValueChange(event: unknown): void {
    this.valueChange.emit(readInPlaceValue(event));
  }

  protected onSubmit(): void {
    this.saved.emit(this.editor()?.value ?? this.resolvedValue() ?? null);
  }

  protected onCancel(): void {
    this.cancelled.emit();
  }
}

function readInPlaceValue(event: unknown): SfInPlaceValue {
  if (event && typeof event === 'object' && 'value' in event) {
    const value = (event as { value?: SfInPlaceValue }).value;
    return value ?? null;
  }
  return (event as SfInPlaceValue) ?? null;
}
