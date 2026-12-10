import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  BarSeries3DService,
  Category3DService,
  Chart3DComponent,
  Chart3DModel,
  Chart3DModule,
  ColumnSeries3DService,
  DataLabel3DService,
  DateTime3DService,
  Export3DService,
  ExportType,
  Legend3DService,
  Selection3DService,
  StackingBarSeries3DService,
  StackingColumnSeries3DService,
  Tooltip3DService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfChart3DSeriesType = 'Column' | 'Bar' | 'StackingColumn' | 'StackingBar' | 'StackingColumn100' | 'StackingBar100';

export interface SfChart3DSeries {
  type?: SfChart3DSeriesType;
  dataSource: object[];
  xName: string;
  yName: string;
  name?: string;
  fill?: string;
  columnWidth?: number;
  pointColorMapping?: string;
  dataLabel?: object;
  visible?: boolean;
}

/** Column and legend/tooltip render without extra providers. Bar, stacked, labels, and export are opt-in. */
export const SF_CHART3D_BAR_PROVIDERS = [BarSeries3DService];
export const SF_CHART3D_STACK_PROVIDERS = [StackingColumnSeries3DService, StackingBarSeries3DService];
export const SF_CHART3D_DATETIME_PROVIDERS = [DateTime3DService];
export const SF_CHART3D_DATALABEL_PROVIDERS = [DataLabel3DService];
export const SF_CHART3D_EXPORT_PROVIDERS = [Export3DService];
export const SF_CHART3D_SELECTION_PROVIDERS = [Selection3DService];

const BOUND = [
  'width',
  'height',
  'title',
  'titleStyle',
  'theme',
  'background',
  'palettes',
  'primaryXAxis',
  'primaryYAxis',
  'rotation',
  'tilt',
  'depth',
  'wallSize',
  'enableRotation',
  'legendSettings',
  'tooltip',
  'enableExport',
  'series',
];

@Component({
  selector: 'app-sf-chart-3d',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Chart3DModule, MotionWrapperComponent],
  providers: [Category3DService, ColumnSeries3DService, Legend3DService, Tooltip3DService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-chart3d
        #chart
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [palettes]="palettes()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [primaryXAxis]="resolvedXAxis()"
        [primaryYAxis]="resolvedYAxis()"
        [rotation]="options().rotation ?? rotation()"
        [tilt]="options().tilt ?? tilt()"
        [depth]="options().depth ?? depth()"
        [wallSize]="options().wallSize ?? wallSize()"
        [enableRotation]="options().enableRotation ?? enableRotation()"
        [legendSettings]="resolvedLegend()"
        [tooltip]="resolvedTooltip()"
        [enableExport]="options().enableExport ?? enableExport()"
      >
        <e-chart3d-series-collection>
          @for (series of displaySeries(); track series.name || series.yName) {
            <e-chart3d-series
              [type]="series.type ?? 'Column'"
              [dataSource]="series.dataSource"
              [xName]="series.xName"
              [yName]="series.yName"
              [name]="series.name ?? ''"
              [fill]="series.fill ?? ''"
              [columnWidth]="series.columnWidth ?? 0.7"
              [pointColorMapping]="series.pointColorMapping ?? ''"
              [dataLabel]="series.dataLabel ?? hiddenLabel"
              [visible]="series.visible ?? true"
            />
          }
        </e-chart3d-series-collection>
      </ejs-chart3d>
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfChart3DComponent {
  protected readonly theme = inject(ThemeService);
  private readonly chartRef = viewChild<Chart3DComponent>('chart');

  readonly series = input<readonly SfChart3DSeries[]>([]);
  readonly title = input('');
  readonly height = input('320px');
  readonly rotation = input(7);
  readonly tilt = input(10);
  readonly depth = input(100);
  readonly wallSize = input(2);
  readonly enableRotation = input(true);
  readonly enableExport = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly primaryXAxis = input<object>({ valueType: 'Category', labelStyle: { fontFamily: CHART_FONT } });
  readonly primaryYAxis = input<object>({ labelStyle: { fontFamily: CHART_FONT } });
  readonly options = input<Partial<Chart3DModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly hiddenLabel = { visible: false };
  protected readonly palettes = computed(() => chartPalette(this.theme.isDark()));
  protected readonly displaySeries = computed(() => [...this.series()]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '320px'));
  protected readonly resolvedXAxis = computed(() => this.options().primaryXAxis ?? this.primaryXAxis());
  protected readonly resolvedYAxis = computed(() => this.options().primaryYAxis ?? this.primaryYAxis());
  protected readonly resolvedLegend = computed(() => ({
    visible: this.displaySeries().length > 1,
    position: 'Top' as const,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({ enable: true, ...(this.options().tooltip ?? {}) }));
  protected readonly refreshKey = computed(() => this.displaySeries().map((series) => series.dataSource.length).join('|'));

  constructor() {
    applyUnboundSfOptions(this.chartRef, this.options, BOUND);
  }

  print(): void {
    this.chartRef()?.print();
  }

  exportChart(type: ExportType = 'PNG', fileName = 'chart-3d'): void {
    this.chartRef()?.export(type, fileName);
  }
}
