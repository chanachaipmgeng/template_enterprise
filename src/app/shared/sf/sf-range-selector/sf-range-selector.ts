import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, viewChild } from '@angular/core';
import {
  AreaSeriesService,
  DateTimeService,
  IChangedEventArgs,
  LineSeriesService,
  PeriodSelectorService,
  PeriodsModel,
  RangeNavigatorComponent,
  RangeNavigatorModel,
  RangeNavigatorModule,
  RangeTooltipService,
  StepLineSeriesService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfRangeSeriesType = 'Line' | 'Area' | 'StepLine';
export type SfRangeValueType = 'Double' | 'DateTime' | 'Logarithmic' | 'DateTimeCategory';

const BOUND = [
  'width',
  'height',
  'theme',
  'background',
  'value',
  'valueType',
  'xName',
  'yName',
  'dataSource',
  'series',
  'periodSelectorSettings',
  'tooltip',
];

@Component({
  selector: 'app-sf-range-selector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RangeNavigatorModule, MotionWrapperComponent],
  providers: [
    LineSeriesService,
    AreaSeriesService,
    StepLineSeriesService,
    DateTimeService,
    RangeTooltipService,
    PeriodSelectorService,
  ],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-rangenavigator
        #navigator
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [valueType]="options().valueType ?? valueType()"
        [xName]="options().xName ?? xName()"
        [yName]="options().yName ?? yName()"
        [dataSource]="rows()"
        [value]="resolvedValue()"
        [periodSelectorSettings]="resolvedPeriods()"
        [tooltip]="resolvedTooltip()"
        [labelStyle]="labelStyle"
        (changed)="onChanged($event)"
      >
        <e-rangenavigator-series-collection>
          <e-rangenavigator-series
            [dataSource]="rows()"
            [type]="seriesType()"
            [xName]="xName()"
            [yName]="yName()"
          />
        </e-rangenavigator-series-collection>
      </ejs-rangenavigator>
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfRangeSelectorComponent {
  protected readonly theme = inject(ThemeService);
  private readonly navigatorRef = viewChild<RangeNavigatorComponent>('navigator');

  readonly data = input<readonly object[]>([]);
  readonly xName = input('x');
  readonly yName = input('y');
  readonly valueType = input<SfRangeValueType>('Double');
  readonly seriesType = input<SfRangeSeriesType>('Area');
  readonly value = model<(number | Date)[]>([]);
  readonly periods = input<readonly PeriodsModel[]>([]);
  readonly height = input('160px');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<RangeNavigatorModel>>({});
  readonly changed = output<IChangedEventArgs>();

  protected readonly labelStyle = { fontFamily: CHART_FONT, size: '12px' };
  protected readonly rows = computed(() => [...(this.options().dataSource as object[] | undefined ?? this.data())]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '160px'));
  protected readonly resolvedValue = computed(() => {
    const fromOptions = this.options().value;
    if (fromOptions && fromOptions.length) return fromOptions;
    const current = this.value();
    return current.length ? current : [];
  });
  protected readonly resolvedPeriods = computed(() => {
    if (this.options().periodSelectorSettings) return this.options().periodSelectorSettings;
    return { periods: [...this.periods()] };
  });
  protected readonly resolvedTooltip = computed(() => ({ enable: true, ...(this.options().tooltip ?? {}) }));
  protected readonly refreshKey = computed(() => String(this.rows().length));

  constructor() {
    applyUnboundSfOptions(this.navigatorRef, this.options, BOUND);
  }

  protected onChanged(event: IChangedEventArgs): void {
    this.changed.emit(event);
    const start = event.start;
    const end = event.end;
    const current = this.value();
    if (current.length === 2 && current[0] === start && current[1] === end) return;
    this.value.set([start, end]);
  }
}
