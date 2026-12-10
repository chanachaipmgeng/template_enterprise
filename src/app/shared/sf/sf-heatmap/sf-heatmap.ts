import { ChangeDetectionStrategy, Component, computed, inject, input, output, viewChild } from '@angular/core';
import {
  AdaptorService,
  HeatMapComponent,
  HeatMapModel,
  HeatMapModule,
  ISelectedEventArgs,
  LegendService,
  TooltipService,
} from '@syncfusion/ej2-angular-heatmap';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfHeatMapCellType = 'Rect' | 'Bubble';
export type SfHeatMapPaletteType = 'Gradient' | 'Fixed';
export type SfHeatMapData = readonly (readonly number[])[] | readonly object[];

const BOUND = [
  'width',
  'height',
  'theme',
  'backgroundColor',
  'dataSource',
  'dataSourceSettings',
  'xAxis',
  'yAxis',
  'paletteSettings',
  'cellSettings',
  'legendSettings',
  'tooltipSettings',
  'showTooltip',
  'allowSelection',
  'titleSettings',
];

@Component({
  selector: 'app-sf-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeatMapModule, MotionWrapperComponent],
  providers: [LegendService, TooltipService, AdaptorService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-heatmap
        #map
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        backgroundColor="transparent"
        [theme]="theme.sfTheme()"
        [dataSource]="rows()"
        [dataSourceSettings]="resolvedAdaptor()"
        [xAxis]="resolvedXAxis()"
        [yAxis]="resolvedYAxis()"
        [paletteSettings]="resolvedPalette()"
        [cellSettings]="resolvedCells()"
        [legendSettings]="resolvedLegend()"
        [showTooltip]="options().showTooltip ?? tooltip()"
        [tooltipSettings]="resolvedTooltip()"
        [allowSelection]="options().allowSelection ?? selection()"
        [titleSettings]="titleSettings()"
        (cellSelected)="cellSelected.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfHeatMapComponent {
  protected readonly theme = inject(ThemeService);
  private readonly mapRef = viewChild<HeatMapComponent>('map');

  readonly data = input<SfHeatMapData>([]);
  readonly xLabels = input<readonly string[]>([]);
  readonly yLabels = input<readonly string[]>([]);
  readonly xMapping = input('x');
  readonly yMapping = input('y');
  readonly valueMapping = input('value');
  readonly cellType = input<SfHeatMapCellType>('Rect');
  readonly showLabels = input(false);
  readonly paletteType = input<SfHeatMapPaletteType>('Gradient');
  readonly palette = input<readonly { color: string; value?: number; label?: string }[]>([]);
  readonly tooltip = input(true);
  readonly selection = input(false);
  readonly title = input('');
  readonly height = input('320px');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<HeatMapModel>>({});
  readonly cellSelected = output<ISelectedEventArgs>();

  protected readonly rows = computed(() => [...(this.options().dataSource as readonly unknown[] | undefined ?? this.data())]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '320px'));
  protected readonly jsonData = computed(() => this.rows().some((row) => !Array.isArray(row)));
  protected readonly resolvedAdaptor = computed(() => this.options().dataSourceSettings ?? (
    this.jsonData()
      ? {
          isJsonData: true,
          adaptorType: 'Cell' as const,
          xDataMapping: this.xMapping(),
          yDataMapping: this.yMapping(),
          valueMapping: this.valueMapping(),
        }
      : { isJsonData: false, adaptorType: 'None' as const }
  ));
  protected readonly resolvedXAxis = computed(() => this.options().xAxis ?? {
    labels: [...this.xLabels()],
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
  });
  protected readonly resolvedYAxis = computed(() => this.options().yAxis ?? {
    labels: [...this.yLabels()],
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
  });
  protected readonly resolvedPalette = computed(() => {
    if (this.options().paletteSettings) return this.options().paletteSettings;
    const custom = this.palette();
    const colors = custom.length ? custom : chartPalette(this.theme.isDark()).map((color) => ({ color }));
    return { type: this.paletteType(), palette: [...colors] };
  });
  protected readonly resolvedCells = computed(() => ({
    tileType: this.cellType(),
    showLabel: this.showLabels(),
    bubbleType: 'Size' as const,
    textStyle: { fontFamily: CHART_FONT, size: '11px' },
    ...(this.options().cellSettings ?? {}),
  }));
  protected readonly resolvedLegend = computed(() => ({
    visible: true,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({
    font: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().tooltipSettings ?? {}),
  }));
  protected readonly titleSettings = computed(() => this.options().titleSettings ?? {
    text: this.title(),
    textStyle: { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' },
  });
  protected readonly refreshKey = computed(() => String(this.rows().length) + this.cellType());

  constructor() {
    applyUnboundSfOptions(this.mapRef, this.options, BOUND);
  }
}
