import { ChangeDetectionStrategy, Component, effect, input, output, viewChild } from '@angular/core';
import { RatingComponent, RatingModule } from '@syncfusion/ej2-angular-inputs';
import type { RatingModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfRatingPrecision = 'Full' | 'Half' | 'Quarter' | 'Exact';

export interface SfRatingOptions extends Partial<RatingModel> {
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'itemsCount',
  'precision',
  'readOnly',
  'allowReset',
  'showTooltip',
  'showLabel',
  'disabled',
  'cssClass',
  'min',
  'motion',
] as const;

@Component({
  selector: 'app-sf-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RatingModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <input
        ejs-rating
        #box
        [value]="pick('value', value())"
        [itemsCount]="pick('itemsCount', itemsCount())"
        [precision]="pick('precision', precision())"
        [readOnly]="pick('readOnly', readonly())"
        [allowReset]="pick('allowReset', allowReset())"
        [showTooltip]="pick('showTooltip', showTooltip())"
        [showLabel]="pick('showLabel', showLabel())"
        [disabled]="pick('disabled', disabled())"
        [cssClass]="pick('cssClass', cssClass())"
        [min]="pick('min', min())"
        (valueChanged)="onValue($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; }
  `,
})
export class SfRatingComponent {
  readonly value = input(0);
  readonly itemsCount = input(5);
  readonly precision = input<SfRatingPrecision>('Full');
  readonly readonly = input(false);
  readonly allowReset = input(false);
  readonly showTooltip = input(true);
  readonly showLabel = input(false);
  readonly labelTemplate = input('');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly min = input(0);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfRatingOptions>({});
  readonly valueChange = output<number>();

  private readonly box = viewChild(RatingComponent);

  constructor() {
    effect(() => {
      const control = this.box();
      const options = this.options();
      sfPassThrough(control, options, BOUND);
      const label = options.labelTemplate ?? (this.labelTemplate() || undefined);
      if (label) control?.setProperties({ labelTemplate: label }, true);
    });
  }

  protected pick<K extends keyof RatingModel>(key: K, fallback: RatingModel[K]): RatingModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onValue(event: { value?: number | null }): void {
    this.valueChange.emit(typeof event.value === 'number' ? event.value : 0);
  }
}
