import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { NumericTextBoxComponent, NumericTextBoxModule } from '@syncfusion/ej2-angular-inputs';
import type { NumericTextBoxModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfNumberPreset = 'default' | 'yearBe' | 'md' | 'int' | 'percent' | 'thb';

export interface SfNumberOptions extends Partial<NumericTextBoxModel> {
  preset?: SfNumberPreset;
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'enabled',
  'min',
  'max',
  'step',
  'format',
  'decimals',
  'showSpinButton',
  'width',
  'placeholder',
  'strictMode',
  'currency',
  'preset',
  'motion',
] as const;

@Component({
  selector: 'app-sf-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NumericTextBoxModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-numerictextbox
        #box
        [value]="pick('value', value() ?? 0)"
        [enabled]="pick('enabled', !disabled())"
        [min]="resolvedMin()"
        [max]="resolvedMax()"
        [step]="resolvedStep()"
        [format]="resolvedFormat()"
        [decimals]="resolvedDecimals()"
        [showSpinButton]="pick('showSpinButton', showSpinButton())"
        [strictMode]="pick('strictMode', strictMode())"
        [width]="pick('width', width())"
        [placeholder]="pick('placeholder', placeholder())"
        (change)="onChange($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfNumberComponent {
  readonly value = input<number | null>(0);
  readonly preset = input<SfNumberPreset>('default');
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input<number | undefined>(undefined);
  readonly format = input<string | undefined>(undefined);
  readonly decimals = input<number | undefined>(undefined);
  readonly showSpinButton = input(true);
  readonly strictMode = input(true);
  readonly disabled = input(false);
  readonly width = input('100%');
  readonly placeholder = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfNumberOptions>({});
  readonly valueChange = output<number>();

  private readonly box = viewChild<NumericTextBoxComponent>('box');
  private readonly activePreset = computed(() => this.options().preset ?? this.preset());

  protected readonly resolvedFormat = computed(() => {
    const explicit = this.options().format ?? this.format();
    if (explicit) return explicit;
    switch (this.activePreset()) {
      case 'yearBe':
        return '####';
      case 'thb':
        return 'c2';
      case 'int':
      case 'percent':
        return 'n0';
      case 'md':
        return 'n2';
      default:
        return 'n2';
    }
  });

  protected readonly resolvedDecimals = computed(() => {
    const explicit = this.options().decimals ?? this.decimals();
    if (explicit != null) return explicit;
    const preset = this.activePreset();
    return preset === 'yearBe' || preset === 'int' || preset === 'percent' ? 0 : 2;
  });

  protected readonly resolvedStep = computed(() => {
    const explicit = this.options().step ?? this.step();
    if (explicit != null) return explicit;
    return this.activePreset() === 'md' ? 0.25 : 1;
  });

  protected readonly resolvedMin = computed(
    () => this.options().min ?? this.min() ?? (this.activePreset() === 'yearBe' ? 2550 : 0),
  );

  protected readonly resolvedMax = computed(() => {
    const explicit = this.options().max ?? this.max();
    if (explicit != null) return explicit;
    if (this.activePreset() === 'yearBe') return 2650;
    if (this.activePreset() === 'thb') return 999_999_999;
    return 999999;
  });

  protected readonly resolvedCurrency = computed(() => {
    const explicit = this.options().currency;
    if (explicit) return explicit;
    return this.activePreset() === 'thb' ? 'THB' : '';
  });

  constructor() {
    effect(() => {
      const control = this.box();
      sfPassThrough(control, this.options(), BOUND);
      const currency = this.resolvedCurrency();
      if (currency) control?.setProperties({ currency }, true);
    });
  }

  protected pick<K extends keyof NumericTextBoxModel>(key: K, fallback: NumericTextBoxModel[K]): NumericTextBoxModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChange(event: { value?: number | null }): void {
    const num = typeof event.value === 'number' && Number.isFinite(event.value) ? event.value : 0;
    this.valueChange.emit(num);
  }
}
