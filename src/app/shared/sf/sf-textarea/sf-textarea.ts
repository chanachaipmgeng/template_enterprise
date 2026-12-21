import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { TextAreaComponent, TextAreaModule } from '@syncfusion/ej2-angular-inputs';
import type { FloatLabelType, TextAreaModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPick } from '../sf-option';

export type SfTextAreaResize = 'Vertical' | 'Horizontal' | 'Both' | 'None';

export interface SfTextAreaOptions extends Partial<TextAreaModel> {
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'placeholder',
  'rows',
  'cols',
  'resizeMode',
  'maxLength',
  'floatLabelType',
  'enabled',
  'readonly',
  'cssClass',
  'width',
  'motion',
] as const;

@Component({
  selector: 'app-sf-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextAreaModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-textarea
        #box
        [value]="pick('value', value())"
        [placeholder]="pick('placeholder', placeholder())"
        [rows]="pick('rows', rows())"
        [cols]="pick('cols', cols())"
        [resizeMode]="pick('resizeMode', resizeMode())"
        [maxLength]="resolvedMax()"
        [floatLabelType]="pick('floatLabelType', floatLabelType())"
        [enabled]="pick('enabled', !disabled())"
        [readonly]="pick('readonly', readonly())"
        [cssClass]="pick('cssClass', cssClass())"
        [width]="pick('width', width())"
        (input)="onValue($event)"
        (change)="onValue($event)"
      />
      @if (resolvedMax() > 0) {
        <p class="sf-count">{{ shown().length }}/{{ resolvedMax() }}</p>
      }
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
    .sf-count { margin: var(--space-1) 0 0; text-align: end; font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
  `,
})
export class SfTextAreaComponent {
  readonly value = input('');
  readonly placeholder = input('');
  readonly rows = input(3);
  readonly cols = input(20);
  readonly resizeMode = input<SfTextAreaResize>('Vertical');
  readonly maxLength = input(0);
  readonly floatLabelType = input<FloatLabelType>('Never');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly cssClass = input('');
  readonly width = input('100%');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfTextAreaOptions>({});
  readonly valueChange = output<string>();

  private readonly box = viewChild<TextAreaComponent>('box');
  private readonly typed = signal<string | null>(null);
  protected readonly shown = computed(() => this.typed() ?? this.pick('value', this.value()) ?? '');

  protected readonly resolvedMax = computed(() => {
    const fromOptions = this.options().maxLength;
    return fromOptions != null && fromOptions > 0 ? fromOptions : this.maxLength();
  });

  constructor() {
    effect(() => {
      this.value();
      this.typed.set(null);
    });
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof TextAreaModel>(key: K, fallback: TextAreaModel[K]): TextAreaModel[K] {
    return sfPick(this.options(), key, fallback);
  }

  protected onValue(event: { value?: string | null }): void {
    const next = event.value ?? '';
    this.typed.set(next);
    this.valueChange.emit(next);
  }
}
