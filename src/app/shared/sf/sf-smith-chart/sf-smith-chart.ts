import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  SmithchartComponent,
  SmithchartLegendService,
  SmithchartModel,
  SmithchartModule,
  TooltipRenderService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfSmithRenderType = 'Impedance' | 'Admittance';

export interface SfSmithPoint {
  resistance: number;
  reactance: number;
  tooltip?: string;
}

export interface SfSmithSeries {
  name?: string;
  points: readonly SfSmithPoint[];
  fill?: string;
  marker?: object;
  enableSmartLabels?: boolean;
}

const BOUND = [
  'width',
  'height',
  'title',
  'theme',
  'background',
  'renderType',
  'legendSettings',
  'series',
  'font',
];

@Component({
  selector: 'app-sf-smith-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SmithchartModule, MotionWrapperComponent],
  providers: [SmithchartLegendService, TooltipRenderService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-smithchart
        #chart
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [title]="titleText()"
        [font]="titleFont"
        [renderType]="options().renderType ?? renderType()"
        [legendSettings]="resolvedLegend()"
        [series]="resolvedSeries()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfSmithChartComponent {
  protected readonly theme = inject(ThemeService);
  private readonly chartRef = viewChild<SmithchartComponent>('chart');

  readonly points = input<readonly SfSmithPoint[]>([]);
  readonly series = input<readonly SfSmithSeries[]>([]);
  readonly title = input('');
  readonly height = input('360px');
  readonly renderType = input<SfSmithRenderType>('Impedance');
  readonly markers = input(true);
  readonly dataLabels = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<SmithchartModel>>({});

  protected readonly titleFont = { fontFamily: CHART_FONT, size: '14px' };
  protected readonly titleText = computed(() => {
    const text = this.options().title;
    if (text && typeof text === 'object' && 'text' in text) return text;
    return { text: this.title(), font: this.titleFont };
  });
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '360px'));
  protected readonly resolvedSeries = computed(() => {
    const fromOptions = this.options().series;
    if (fromOptions?.length) return fromOptions;
    const explicit = this.series();
    const source = explicit.length
      ? explicit
      : this.points().length
        ? [{ points: this.points() }]
        : [];
    return source.map((series) => ({
      points: [...series.points],
      name: series.name ?? '',
      fill: series.fill,
      enableSmartLabels: series.enableSmartLabels ?? this.dataLabels(),
      marker: series.marker ?? {
        visible: this.markers(),
        width: 8,
        height: 8,
        shape: 'Circle',
        dataLabel: { visible: this.dataLabels(), font: { fontFamily: CHART_FONT, size: '11px' } },
      },
    }));
  });
  protected readonly resolvedLegend = computed(() => ({
    visible: this.resolvedSeries().length > 1,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly refreshKey = computed(() => String(this.resolvedSeries().length));

  constructor() {
    applyUnboundSfOptions(this.chartRef, this.options, BOUND);
  }
}
