import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, FormArray, FormGroup, ValidationErrors } from '@angular/forms';
import { ErrorOption, FormEventArgs, FormValidator, FormValidatorModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SF_FORM_VALIDATOR_TH, registerSfFormsThai } from '../sf-forms-l10n';

/** Rules for one named field. A value may be a parameter, or `[parameter | validatorFn, message]`. */
export type SfFormFieldRules = { [rule: string]: unknown };

/** Syncfusion FormValidator rules, keyed by the control `name`. */
export type SfFormRules = { [name: string]: SfFormFieldRules };

export interface SfFormFieldError {
  field: string;
  message: string;
}

export interface SfFormValidatorOptions extends Partial<FormValidatorModel> {
  motion?: MotionInput;
  /** Overrides Thai messages by rule name (`required`) or by `field.rule`. */
  messages?: Readonly<Record<string, string>>;
  /**
   * Inserts the message in the nearest `app-form-field`, above its hint.
   * Set false to bind `errorText` to the form-field `hint` input instead.
   */
  placeInFormField?: boolean;
}

interface SfValidatorConfig {
  locale: string;
  ignore?: string;
  errorClass?: string;
  validClass?: string;
  errorElement: string;
  errorContainer?: string;
  errorOption?: ErrorOption;
  placeInFormField: boolean;
}

const ANGULAR_TO_SF: { readonly [key: string]: string } = {
  required: 'required',
  email: 'email',
  minlength: 'minLength',
  maxlength: 'maxLength',
  min: 'min',
  max: 'max',
  pattern: 'pattern',
  requiredtrue: 'required',
};

@Component({
  selector: 'app-sf-form-validator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="fade-up">
      <form #formEl novalidate (submit)="onSubmit($event)" (reset)="onReset()">
        <ng-content />
        <div #errorBin hidden></div>
      </form>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    form { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
    :host ::ng-deep .fine.sf-field-error {
      margin: 0;
      color: var(--bad);
      font-size: var(--text-sm);
      line-height: 1.45;
    }
  `,
})
export class SfFormValidatorComponent {
  readonly rules = input<SfFormRules>({});
  /** When set, Angular control errors join the same message map. Syncfusion rules win per field. */
  readonly formGroup = input<FormGroup | null>(null);
  readonly messages = input<Readonly<Record<string, string>>>({});
  readonly placeInFormField = input(true);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<SfFormValidatorOptions>({});

  readonly errorsChange = output<readonly SfFormFieldError[]>();
  readonly statusChange = output<boolean>();
  readonly submitValid = output<boolean>();

  readonly errors = signal<readonly SfFormFieldError[]>([]);
  readonly errorText = computed(() => {
    const text: { [field: string]: string } = {};
    for (const error of this.errors()) text[error.field] = error.message;
    return text;
  });

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  private readonly errorBin = viewChild<ElementRef<HTMLDivElement>>('errorBin');
  private validator: FormValidator | null = null;
  private html5Rules: SfFormRules = {};
  private readonly sfMessages = new Map<string, string>();
  private angularMessages = new Map<string, string>();
  private lastKey = '';
  private lastValid: boolean | null = null;
  private readonly submitted = signal(false);

  private readonly resolvedMessages = computed(() => this.options().messages ?? this.messages());
  private readonly compiledRules = computed(() =>
    applyRuleMessages(this.options().rules ?? this.rules(), this.resolvedMessages()),
  );
  private readonly validatorConfig = computed<SfValidatorConfig>(() => {
    const opt = this.options();
    return {
      locale: opt.locale ?? 'th',
      ignore: opt.ignore,
      errorClass: opt.errorClass,
      validClass: opt.validClass,
      errorElement: opt.errorElement ?? 'span',
      errorContainer: opt.errorContainer,
      errorOption: opt.errorOption,
      placeInFormField: opt.placeInFormField ?? this.placeInFormField(),
    };
  });

  constructor() {
    registerSfFormsThai();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.mount());
    effect(() => {
      const rules = this.compiledRules();
      const config = this.validatorConfig();
      const validator = this.validator;
      if (!validator) return;
      validator.rules = mergeRules(this.html5Rules, rules) as NonNullable<FormValidatorModel['rules']>;
      this.applyConfig(validator, config);
    });
    effect((onCleanup) => {
      const group = this.formGroup();
      if (!group) return;
      const sub = group.statusChanges.subscribe(() => {
        this.refreshAngular(this.submitted());
        this.publish();
      });
      onCleanup(() => sub.unsubscribe());
    });
    destroyRef.onDestroy(() => {
      try {
        this.validator?.destroy();
      } catch {
        // Teardown can detach the form before Syncfusion finishes reset.
      }
      this.validator = null;
    });
  }

  /** Message for one field, for `app-form-field` `[hint]` when `placeInFormField` is false. */
  fieldMessage(field: string): string {
    return this.errorText()[field] ?? '';
  }

  validate(field?: string): boolean {
    const group = this.formGroup();
    if (field) group?.get(field)?.markAsTouched();
    else {
      this.submitted.set(true);
      group?.markAllAsTouched();
    }
    const sfOk = this.validator ? this.validator.validate(field) : true;
    this.refreshAngular(!field);
    this.publish();
    const ngOk = field ? (group?.get(field)?.valid ?? true) : (group?.valid ?? true);
    const ok = sfOk && ngOk;
    this.emitStatus(ok);
    return ok;
  }

  reset(): void {
    this.submitted.set(false);
    this.formGroup()?.reset();
    this.validator?.reset();
  }

  addRules(name: string, rules: SfFormFieldRules): void {
    this.validator?.addRules(name, rules);
  }

  removeRules(name?: string, rules?: string[]): void {
    this.validator?.removeRules(name, rules);
  }

  /** Re-reads inputs added after the validator attached. */
  refresh(): void {
    this.validator?.refresh();
  }

  protected onSubmit(event: Event): void {
    this.submitted.set(true);
    this.formGroup()?.markAllAsTouched();
    const submit = this.options().submit;
    if (typeof submit === 'function') submit(event);
    const sfOk = this.validator ? this.validator.validate() : true;
    this.refreshAngular(true);
    this.publish();
    const ok = sfOk && (this.formGroup()?.valid ?? true);
    if (!ok) event.preventDefault();
    this.submitValid.emit(ok);
    this.emitStatus(ok);
  }

  protected onReset(): void {
    this.submitted.set(false);
    this.sfMessages.clear();
    this.angularMessages.clear();
    this.lastValid = null;
    this.publish();
  }

  private mount(): void {
    const form = this.formEl()?.nativeElement;
    if (!form) return;
    if (this.validator?.element === form) return;
    try {
      this.validator?.destroy();
    } catch {
      // The previous form node may already be gone.
    }
    const source = this.compiledRules();
    const validator = new FormValidator(form, this.createModel(cloneRules(source)));
    this.html5Rules = diffAddedRules(source, validator.rules);
    this.validator = validator;
  }

  private createModel(rules: SfFormRules): FormValidatorModel {
    const config = this.validatorConfig();
    const model: FormValidatorModel = {
      rules: rules as NonNullable<FormValidatorModel['rules']>,
      locale: config.locale,
      errorElement: config.errorElement,
      validationComplete: (args) => this.onValidated(args),
      customPlacement: ((input: HTMLElement, error: HTMLElement) => {
        this.placeSfError(input, error);
      }) as FormValidatorModel['customPlacement'],
    };
    if (config.ignore) model.ignore = config.ignore;
    if (config.errorClass) model.errorClass = config.errorClass;
    if (config.validClass) model.validClass = config.validClass;
    if (config.errorContainer) model.errorContainer = config.errorContainer;
    if (config.errorOption != null) model.errorOption = config.errorOption;
    return model;
  }

  private applyConfig(validator: FormValidator, config: SfValidatorConfig): void {
    if (validator.locale !== config.locale) {
      validator.locale = config.locale;
      validator.localeFunc();
    }
    if (config.errorClass && validator.errorClass !== config.errorClass) validator.errorClass = config.errorClass;
    if (config.validClass && validator.validClass !== config.validClass) validator.validClass = config.validClass;
    if (config.errorElement && validator.errorElement !== config.errorElement) {
      validator.errorElement = config.errorElement;
    }
    if (config.errorContainer && validator.errorContainer !== config.errorContainer) {
      validator.errorContainer = config.errorContainer;
    }
    if (config.ignore && validator.ignore !== config.ignore) validator.ignore = config.ignore;
    if (config.errorOption != null && validator.errorOption !== config.errorOption) {
      validator.errorOption = config.errorOption;
    }
  }

  private placeSfError(input: HTMLElement, error: HTMLElement): void {
    const custom = this.options().customPlacement;
    if (typeof custom === 'function') {
      (custom as unknown as (field: HTMLElement, message: HTMLElement) => void).call(this.validator, input, error);
      return;
    }
    const bin = this.errorBin()?.nativeElement ?? input.closest('form');
    bin?.appendChild(error);
  }

  private onValidated(args: unknown): void {
    if (!isFormEvent(args) || !args.inputName) return;
    if (args.status === 'failure' && args.message) this.sfMessages.set(args.inputName, args.message);
    else this.sfMessages.delete(args.inputName);
    const extra = this.options().validationComplete;
    if (typeof extra === 'function') extra(args);
    this.refreshAngular(this.submitted());
    this.publish();
  }

  private refreshAngular(showUntouched: boolean): void {
    this.angularMessages = collectAngularMessages(
      this.formGroup(),
      this.resolvedMessages(),
      showUntouched || this.submitted(),
    );
  }

  private publish(): void {
    const merged = new Map(this.angularMessages);
    for (const [field, message] of this.sfMessages) merged.set(field, message);
    const list: SfFormFieldError[] = [];
    for (const [field, message] of merged) list.push({ field, message });
    const key = list.map((error) => `${error.field}\u0000${error.message}`).join('\n');
    if (key !== this.lastKey) {
      this.lastKey = key;
      this.errors.set(list);
      this.errorsChange.emit(list);
      if (this.shouldPaint()) this.paint(list);
      else this.clearPainted();
    }
    const group = this.formGroup();
    this.emitStatus(list.length === 0 && (group ? group.valid : true));
  }

  private shouldPaint(): boolean {
    return this.validatorConfig().placeInFormField && this.options().customPlacement == null;
  }

  private paint(errors: readonly SfFormFieldError[]): void {
    const form = this.formEl()?.nativeElement;
    if (!form) return;
    const live = new Set(errors.map((error) => error.field));
    form.querySelectorAll('[data-sf-field-error]').forEach((node) => {
      const field = node.getAttribute('data-sf-field-error');
      if (!field || !live.has(field)) node.remove();
    });
    for (const error of errors) {
      const input = findFieldInput(form, error.field);
      const slot = input ? errorSlot(input) : null;
      if (!slot) continue;
      upsertError(slot, error.field, error.message);
    }
  }

  private clearPainted(): void {
    this.formEl()
      ?.nativeElement.querySelectorAll('[data-sf-field-error]')
      .forEach((node) => node.remove());
  }

  private emitStatus(valid: boolean): void {
    if (this.lastValid === valid) return;
    this.lastValid = valid;
    this.statusChange.emit(valid);
  }
}

function applyRuleMessages(rules: SfFormRules, messages: Readonly<Record<string, string>>): SfFormRules {
  const next: SfFormRules = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    const copy: SfFormFieldRules = {};
    for (const [rule, value] of Object.entries(fieldRules)) {
      copy[rule] = withMessage(value, messages[`${field}.${rule}`] ?? messages[rule]);
    }
    next[field] = copy;
  }
  return next;
}

function withMessage(value: unknown, message: string | undefined): unknown {
  if (!message) return value;
  if (Array.isArray(value)) {
    if (value.length >= 2 && typeof value[1] === 'string') return value;
    return [value[0], message];
  }
  return [value, message];
}

function cloneRules(rules: SfFormRules): SfFormRules {
  const next: SfFormRules = {};
  for (const [name, fieldRules] of Object.entries(rules)) next[name] = { ...fieldRules };
  return next;
}

function diffAddedRules(source: SfFormRules, actual: SfFormRules): SfFormRules {
  const extra: SfFormRules = {};
  for (const [name, fieldRules] of Object.entries(actual)) {
    const original = source[name];
    if (!original) {
      extra[name] = { ...fieldRules };
      continue;
    }
    const added: SfFormFieldRules = {};
    for (const [rule, value] of Object.entries(fieldRules)) {
      if (!(rule in original)) added[rule] = value;
    }
    if (Object.keys(added).length) extra[name] = added;
  }
  return extra;
}

function mergeRules(base: SfFormRules, override: SfFormRules): SfFormRules {
  const next: SfFormRules = {};
  for (const [name, fieldRules] of Object.entries(base)) next[name] = { ...fieldRules };
  for (const [name, fieldRules] of Object.entries(override)) {
    next[name] = { ...(next[name] ?? {}), ...fieldRules };
  }
  return next;
}

function collectAngularMessages(
  group: FormGroup | null,
  messages: Readonly<Record<string, string>>,
  showUntouched: boolean,
): Map<string, string> {
  const found = new Map<string, string>();
  if (!group) return found;
  walkControls(group, (name, control) => {
    if (!showUntouched && !control.touched) return;
    const message = messageForErrors(control.errors, messages);
    if (message) found.set(name, message);
  });
  return found;
}

function walkControls(group: FormGroup, visit: (name: string, control: AbstractControl) => void): void {
  for (const [name, control] of Object.entries(group.controls)) {
    if (control instanceof FormGroup) {
      walkControls(control, visit);
      continue;
    }
    if (control instanceof FormArray) {
      control.controls.forEach((child, index) => {
        if (child instanceof FormGroup) walkControls(child, visit);
        else visit(`${name}.${index}`, child);
      });
      continue;
    }
    visit(name, control);
  }
}

function messageForErrors(errors: ValidationErrors | null, messages: Readonly<Record<string, string>>): string | null {
  if (!errors) return null;
  for (const [key, value] of Object.entries(errors)) {
    const custom = readCustomMessage(value);
    if (custom) return custom;
    const sfKey = ANGULAR_TO_SF[key] ?? key;
    const template = messages[key] ?? messages[sfKey] ?? SF_FORM_VALIDATOR_TH[sfKey];
    if (!template) continue;
    return formatTemplate(template, templateValues(key, value));
  }
  return null;
}

function readCustomMessage(value: unknown): string | null {
  if (typeof value === 'string' && value) return value;
  if (typeof value === 'object' && value !== null && 'message' in value) {
    const message = value['message'];
    if (typeof message === 'string' && message) return message;
  }
  return null;
}

function templateValues(key: string, value: unknown): readonly unknown[] {
  if (typeof value !== 'object' || value === null) return [];
  const bag = value as { readonly [key: string]: unknown };
  switch (key) {
    case 'minlength':
    case 'maxlength':
      return [bag['requiredLength']];
    case 'min':
      return [bag['min']];
    case 'max':
      return [bag['max']];
    default:
      return [];
  }
}

function formatTemplate(template: string, values: readonly unknown[]): string {
  return template.replace(/\{(\d+)\}/g, (_match, index: string) => {
    const value = values[Number(index)];
    return value == null ? '' : String(value);
  });
}

function isFormEvent(args: unknown): args is FormEventArgs {
  return typeof args === 'object' && args !== null && 'inputName' in args;
}

function findFieldInput(form: HTMLFormElement, field: string): HTMLElement | null {
  const escaped = CSS.escape(field);
  const found = form.querySelector(`[name="${escaped}"], [formcontrolname="${escaped}"]`);
  return found instanceof HTMLElement ? found : null;
}

function errorSlot(input: HTMLElement): HTMLElement | null {
  const field = input.closest('app-form-field');
  const host = field?.querySelector('.field');
  if (host instanceof HTMLElement) return host;
  return input.parentElement;
}

function upsertError(slot: HTMLElement, field: string, message: string): void {
  const escaped = CSS.escape(field);
  const existing = slot.querySelector(`[data-sf-field-error="${escaped}"]`);
  const node = existing instanceof HTMLElement ? existing : document.createElement('span');
  if (!existing) {
    node.className = 'fine sf-field-error';
    node.setAttribute('data-sf-field-error', field);
    node.setAttribute('role', 'alert');
    const hint = slot.querySelector(':scope > .fine:not(.sf-field-error)');
    if (hint) slot.insertBefore(node, hint);
    else slot.appendChild(node);
  }
  node.textContent = message;
}
