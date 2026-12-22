import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { TextBoxComponent, TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import type { FloatLabelType, TextBoxModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfIconTemplate, sfPassThrough, sfPickOption } from '../sf-options';

export interface SfTextboxOptions extends Partial<TextBoxModel> {
  prependIcon?: string;
  appendIcon?: string;
  maxLength?: number;
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'placeholder',
  'floatLabelType',
  'showClearButton',
  'type',
  'readonly',
  'enabled',
  'htmlAttributes',
  'cssClass',
  'width',
  'prependTemplate',
  'appendTemplate',
  'prependIcon',
  'appendIcon',
  'maxLength',
  'motion',
] as const;

@Component({
  selector: 'app-sf-textbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextBoxModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-textbox
        #box
        [value]="pick('value', value())"
        [placeholder]="pick('placeholder', placeholder())"
        [floatLabelType]="pick('floatLabelType', floatLabelType())"
        [showClearButton]="pick('showClearButton', showClearButton())"
        [type]="pick('type', type())"
        [readonly]="pick('readonly', readonly())"
        [enabled]="pick('enabled', !disabled())"
        [htmlAttributes]="htmlAttrs()"
        [cssClass]="pick('cssClass', cssClass())"
        [width]="pick('width', width())"
        (input)="onValue($event)"
        (change)="onValue($event)"
        (focus)="focus.emit()"
        (blur)="blur.emit()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfTextboxComponent {
  readonly value = input('');
  readonly placeholder = input('');
  readonly floatLabelType = input<FloatLabelType>('Never');
  readonly showClearButton = input(false);
  readonly type = input('text');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly maxLength = input(0);
  readonly prependIcon = input('');
  readonly appendIcon = input('');
  readonly cssClass = input('');
  readonly width = input('100%');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfTextboxOptions>({});
  readonly valueChange = output<string>();
  readonly focus = output<void>();
  readonly blur = output<void>();

  private readonly box = viewChild<TextBoxComponent>('box');

  protected readonly htmlAttrs = computed(() => {
    const options = this.options();
    const attrs: Record<string, string> = { ...(options.htmlAttributes ?? {}) };
    const fromOptions = options.maxLength;
    const max = attrs['maxlength'] ?? (fromOptions != null ? String(fromOptions) : this.maxLength() > 0 ? String(this.maxLength()) : '');
    if (max) attrs['maxlength'] = max;
    return attrs;
  });

  constructor() {
    effect(() => {
      const control = this.box();
      const options = this.options();
      if (!control?.element) return;
      sfPassThrough(control, options, BOUND);
      // Syncfusion template setters crash on null (read elementRef). Only pass real templates.
      const templates: Record<string, string | ((...args: never[]) => unknown)> = {};
      const prepend = sfIconTemplate(options.prependIcon ?? this.prependIcon(), options.prependTemplate);
      const append = sfIconTemplate(options.appendIcon ?? this.appendIcon(), options.appendTemplate);
      if (prepend) templates['prependTemplate'] = prepend;
      if (append) templates['appendTemplate'] = append;
      if (Object.keys(templates).length) {
        control.setProperties(templates, true);
      }
    });
  }

  protected pick<K extends keyof TextBoxModel>(key: K, fallback: TextBoxModel[K]): TextBoxModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onValue(event: { value?: string | null }): void {
    this.valueChange.emit(event.value ?? '');
  }
}
