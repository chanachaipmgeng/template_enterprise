import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { MaskedTextBoxComponent, MaskedTextBoxModule } from '@syncfusion/ej2-angular-inputs';
import type { FloatLabelType, MaskedTextBoxModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfInputMaskPreset = 'custom' | 'thaiPhone' | 'thaiId';

export interface SfInputMaskOptions extends Partial<MaskedTextBoxModel> {
  preset?: SfInputMaskPreset;
  motion?: MotionInput;
}

export const SF_INPUT_MASKS: Record<Exclude<SfInputMaskPreset, 'custom'>, string> = {
  thaiPhone: '000-000-0000',
  thaiId: '0-0000-00000-00-0',
};

const BOUND = [
  'value',
  'mask',
  'promptChar',
  'customCharacters',
  'placeholder',
  'floatLabelType',
  'enabled',
  'readonly',
  'cssClass',
  'width',
  'preset',
  'motion',
] as const;

@Component({
  selector: 'app-sf-input-mask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MaskedTextBoxModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-maskedtextbox
        #box
        [value]="pick('value', value())"
        [mask]="resolvedMask()"
        [promptChar]="pick('promptChar', promptChar())"
        [customCharacters]="pick('customCharacters', customCharacters())"
        [placeholder]="pick('placeholder', placeholder())"
        [floatLabelType]="pick('floatLabelType', floatLabelType())"
        [enabled]="pick('enabled', !disabled())"
        [readonly]="pick('readonly', readonly())"
        [cssClass]="pick('cssClass', cssClass())"
        [width]="pick('width', width())"
        (change)="onChange($event)"
        (blur)="blur.emit()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfInputMaskComponent {
  readonly value = input('');
  readonly preset = input<SfInputMaskPreset>('custom');
  readonly mask = input('');
  readonly promptChar = input('_');
  readonly customCharacters = input<{ [key: string]: string } | undefined>(undefined);
  readonly placeholder = input('');
  readonly floatLabelType = input<FloatLabelType>('Never');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly cssClass = input('');
  readonly width = input('100%');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfInputMaskOptions>({});
  readonly valueChange = output<string>();
  readonly maskedChange = output<string>();
  readonly blur = output<void>();

  private readonly box = viewChild<MaskedTextBoxComponent>('box');

  protected readonly resolvedMask = computed(() => {
    const explicit = this.options().mask ?? (this.mask() || undefined);
    if (explicit) return explicit;
    const preset = this.options().preset ?? this.preset();
    return preset === 'custom' ? '' : SF_INPUT_MASKS[preset];
  });

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof MaskedTextBoxModel>(key: K, fallback: MaskedTextBoxModel[K]): MaskedTextBoxModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChange(event: { value?: string | null; maskedValue?: string | null }): void {
    this.valueChange.emit(event.value ?? '');
    const masked = event.maskedValue ?? this.box()?.getMaskedValue() ?? '';
    this.maskedChange.emit(masked);
  }
}
