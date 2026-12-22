import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { SliderComponent, SliderModule } from '@syncfusion/ej2-angular-inputs';
import type { LimitDataModel, SliderModel, SliderOrientation, SliderType, TicksDataModel, TooltipDataModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export interface SfSliderOptions extends Partial<SliderModel> {
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'type',
  'min',
  'max',
  'step',
  'ticks',
  'tooltip',
  'limits',
  'orientation',
  'enabled',
  'cssClass',
  'motion',
] as const;

@Component({
  selector: 'app-sf-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SliderModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-slider
        #box
        [value]="sliderValue()"
        [type]="pick('type', type())"
        [min]="pick('min', min())"
        [max]="pick('max', max())"
        [step]="pick('step', step())"
        [ticks]="ticksModel()"
        [tooltip]="tooltipModel()"
        [limits]="limitsModel()"
        [orientation]="pick('orientation', orientation())"
        [enabled]="pick('enabled', !disabled())"
        [cssClass]="pick('cssClass', cssClass())"
        (changed)="onChanged($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; padding: 12px 8px 20px; }
    :host.vertical { height: 220px; width: 80px; }
  `,
  host: {
    '[class.vertical]': 'vertical()',
  },
})
export class SfSliderComponent {
  readonly value = input<number | readonly number[]>(30);
  readonly type = input<SliderType>('Default');
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly ticks = input(false);
  readonly tickStep = input(10);
  readonly tooltip = input(false);
  readonly limits = input<LimitDataModel | null>(null);
  readonly orientation = input<SliderOrientation>('Horizontal');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSliderOptions>({});
  readonly valueChange = output<number | number[]>();

  private readonly box = viewChild<SliderComponent>('box');

  protected readonly vertical = computed(() => (this.options().orientation ?? this.orientation()) === 'Vertical');

  protected readonly sliderValue = computed(() => {
    const type = this.pick('type', this.type());
    const value = this.pick('value', this.value() as number | number[]);
    if (type === 'Range') {
      if (Array.isArray(value)) return [...value];
      const n = typeof value === 'number' ? value : this.min();
      return [this.min(), n];
    }
    return Array.isArray(value) ? (value[0] ?? this.min()) : value;
  });

  protected readonly ticksModel = computed<TicksDataModel>(() => {
    const fromOptions = this.options().ticks;
    if (fromOptions) return fromOptions;
    if (!this.ticks()) return { placement: 'None' };
    return { placement: 'After', largeStep: this.tickStep(), smallStep: Math.max(1, this.step()) };
  });

  protected readonly tooltipModel = computed<TooltipDataModel>(() => {
    const fromOptions = this.options().tooltip;
    if (fromOptions) return fromOptions;
    return this.tooltip() ? { isVisible: true, showOn: 'Always' } : { isVisible: false };
  });

  protected readonly limitsModel = computed<LimitDataModel>(() => this.options().limits ?? this.limits() ?? { enabled: false });

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof SliderModel>(key: K, fallback: SliderModel[K]): SliderModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChanged(event: { value?: number | number[] | null }): void {
    const next = event.value;
    if (typeof next === 'number' || Array.isArray(next)) this.valueChange.emit(next);
  }
}
