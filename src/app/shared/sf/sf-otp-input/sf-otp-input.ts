import { ChangeDetectionStrategy, Component, effect, input, output, viewChild } from '@angular/core';
import { OtpInputComponent, OtpInputModule } from '@syncfusion/ej2-angular-inputs';
import type { OtpInputModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfOtpType = 'number' | 'text' | 'password';
export type SfOtpStyle = 'outlined' | 'underlined' | 'filled';

export interface SfOtpInputOptions extends Partial<OtpInputModel> {
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'length',
  'type',
  'separator',
  'stylingMode',
  'placeholder',
  'disabled',
  'cssClass',
  'autoFocus',
  'motion',
] as const;

@Component({
  selector: 'app-sf-otp-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [OtpInputModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <div
        ejs-otpinput
        #box
        [value]="pick('value', value())"
        [length]="pick('length', length())"
        [type]="pick('type', type())"
        [separator]="pick('separator', separator())"
        [stylingMode]="pick('stylingMode', stylingMode())"
        [placeholder]="pick('placeholder', placeholder())"
        [disabled]="pick('disabled', disabled())"
        [cssClass]="pick('cssClass', cssClass())"
        [autoFocus]="pick('autoFocus', autoFocus())"
        (valueChanged)="onValue($event)"
      ></div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
  `,
})
export class SfOtpInputComponent {
  readonly value = input('');
  readonly length = input(6);
  readonly type = input<SfOtpType>('number');
  readonly separator = input('');
  readonly stylingMode = input<SfOtpStyle>('outlined');
  readonly placeholder = input('');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly autoFocus = input(false);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfOtpInputOptions>({});
  readonly valueChange = output<string>();
  readonly completed = output<string>();

  private readonly box = viewChild(OtpInputComponent);

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof OtpInputModel>(key: K, fallback: OtpInputModel[K]): OtpInputModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onValue(event: { value?: string | number | null }): void {
    const next = String(event.value ?? '');
    this.valueChange.emit(next);
    const size = this.options().length ?? this.length();
    if (next.length >= size) this.completed.emit(next);
  }
}
