import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  CircularChart3DComponent,
  CircularChart3DModel,
  CircularChart3DModule,
  CircularChartDataLabel3DService,
  CircularChartExport3DService,
  CircularChartLegend3DService,
  CircularChartSelection3DService,
  CircularChartTooltip3DService,
  ExportType,
  PieSeries3DService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export interface SfCircularChart3DPoint {
  x: string;
  y: number;
}

export const SF_CIRCULAR_CHART3D_DATALABEL_PROVIDERS = [CircularChartDataLabel3DService];
export const SF_CIRCULAR_CHART3D_EXPORT_PROVIDERS = [CircularChartExport3DService];
export const SF_CIRCULAR_CHART3D_SELECTION_PROVIDERS = [CircularChartSelection3DService];

const BOUND = [
  'width',
  'height',
  'title',
  'titleStyle',
  'theme',
  'background',
  'rotation',
  'tilt',
  'depth',
  'enableRotation',
  'legendSettings',
  'tooltip',
  'enableExport',
  'series',
];

@Component({
  selector: 'app-sf-circular-chart-3d',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CircularChart3DModule, MotionWrapperComponent],
  providers: [PieSeries3DService, CircularChartLegend3DService, CircularChartTooltip3DService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-circularchart3d
        #chart
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [tilt]="options().tilt ?? tilt()"
        [rotation]="options().rotation ?? rotation()"
        [depth]="options().depth ?? depth()"
        [enableRotation]="options().enableRotation ?? enableRotation()"
        [legendSettings]="resolvedLegend()"
        [tooltip]="resolvedTooltip()"
        [enableExport]="options().enableExport ?? false"
        [series]="resolvedSeries()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfCircularChart3DComponent {
  protected readonly theme = inject(ThemeService);
  private readonly chartRef = viewChild<CircularChart3DComponent>('chart');

  readonly data = input<readonly SfCircularChart3DPoint[]>([]);
  readonly title = input('');
  readonly height = input('320px');
  /** `0%` is a pie. Any larger radius, such as `50%`, draws a doughnut. */
  readonly innerRadius = input('0%');
  readonly explode = input(false);
  readonly explodeOffset = input('15px');
  readonly tilt = input(0);
  readonly rotation = input(0);
  readonly depth = input(50);
  readonly enableRotation = input(true);
  readonly dataLabels = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<CircularChart3DModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly palettes = computed(() => chartPalette(this.theme.isDark()));
  protected readonly rows = computed(() => [...this.data()]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '320px'));
  protected readonly resolvedSeries = computed(() => {
    const fromOptions = this.options().series;
    if (fromOptions?.length) return fromOptions;
    return [
      {
        dataSource: this.rows(),
        xName: 'x',
        yName: 'y',
        innerRadius: this.innerRadius(),
        explode: this.explode(),
        explodeOffset: this.explodeOffset(),
        palettes: this.palettes(),
        dataLabel: this.dataLabel(),
      },
    ];
  });
  protected readonly dataLabel = computed(() => ({
    visible: this.dataLabels(),
    position: 'Outside' as const,
    font: { fontFamily: CHART_FONT, size: '12px' },
  }));
  protected readonly resolvedLegend = computed(() => ({
    visible: true,
    position: 'Bottom' as const,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({ enable: true, ...(this.options().tooltip ?? {}) }));
  protected readonly refreshKey = computed(() => String(this.rows().length) + this.innerRadius());

  constructor() {
    applyUnboundSfOptions(this.chartRef, this.options, BOUND);
  }

  print(): void {
    this.chartRef()?.print();
  }

  exportChart(type: ExportType = 'PNG', fileName = 'circular-chart-3d'): void {
    this.chartRef()?.export(type, fileName);
  }
}
