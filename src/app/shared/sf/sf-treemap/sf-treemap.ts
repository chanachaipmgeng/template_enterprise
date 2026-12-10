import { ChangeDetectionStrategy, Component, computed, inject, input, output, viewChild } from '@angular/core';
import {
  IDrillStartEventArgs,
  IItemSelectedEventArgs,
  ImageExportService,
  LayoutMode,
  LevelSettingsModel,
  PdfExportService,
  PrintService,
  TreeMapComponent,
  TreeMapHighlightService,
  TreeMapLegendService,
  TreeMapModel,
  TreeMapModule,
  TreeMapSelectionService,
  TreeMapTooltipService,
} from '@syncfusion/ej2-angular-treemap';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfTreeMapLayout = LayoutMode;

export const SF_TREEMAP_SELECTION_PROVIDERS = [TreeMapSelectionService, TreeMapHighlightService];
export const SF_TREEMAP_EXPORT_PROVIDERS = [PrintService, PdfExportService, ImageExportService];

const BOUND = [
  'width',
  'height',
  'theme',
  'background',
  'dataSource',
  'weightValuePath',
  'colorValuePath',
  'rangeColorValuePath',
  'palette',
  'layoutType',
  'levels',
  'leafItemSettings',
  'legendSettings',
  'tooltipSettings',
  'enableDrillDown',
  'enableBreadcrumb',
  'selectionSettings',
  'highlightSettings',
  'titleSettings',
];

@Component({
  selector: 'app-sf-treemap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TreeMapModule, MotionWrapperComponent],
  providers: [TreeMapTooltipService, TreeMapLegendService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-treemap
        #map
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [dataSource]="rows()"
        [weightValuePath]="options().weightValuePath ?? weightValuePath()"
        [colorValuePath]="options().colorValuePath ?? colorValuePath()"
        [palette]="resolvedPalette()"
        [layoutType]="options().layoutType ?? layout()"
        [levels]="resolvedLevels()"
        [leafItemSettings]="resolvedLeaves()"
        [legendSettings]="resolvedLegend()"
        [tooltipSettings]="resolvedTooltip()"
        [enableDrillDown]="options().enableDrillDown ?? drillDown()"
        [enableBreadcrumb]="options().enableBreadcrumb ?? drillDown()"
        [selectionSettings]="resolvedSelection()"
        [highlightSettings]="resolvedHighlight()"
        [titleSettings]="titleSettings()"
        (itemSelected)="itemSelected.emit($event)"
        (drillStart)="drillStart.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfTreeMapComponent {
  protected readonly theme = inject(ThemeService);
  private readonly mapRef = viewChild<TreeMapComponent>('map');

  readonly data = input<readonly object[]>([]);
  readonly weightValuePath = input('value');
  readonly colorValuePath = input('');
  readonly labelPath = input('name');
  readonly levels = input<readonly LevelSettingsModel[]>([]);
  readonly layout = input<SfTreeMapLayout>('Squarified');
  readonly drillDown = input(false);
  readonly selection = input(false);
  readonly title = input('');
  readonly height = input('360px');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<TreeMapModel>>({});
  readonly itemSelected = output<IItemSelectedEventArgs>();
  readonly drillStart = output<IDrillStartEventArgs>();

  protected readonly rows = computed(() => [...(this.options().dataSource as object[] | undefined ?? this.data())]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '360px'));
  protected readonly resolvedPalette = computed(() => [...(this.options().palette ?? chartPalette(this.theme.isDark()))]);
  protected readonly resolvedLevels = computed(() => [...(this.options().levels ?? this.levels())]);
  protected readonly resolvedLeaves = computed(() => ({
    labelPath: this.labelPath(),
    showLabels: true,
    labelStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().leafItemSettings ?? {}),
  }));
  protected readonly resolvedLegend = computed(() => ({
    visible: Boolean(this.colorValuePath() || this.options().colorValuePath),
    position: 'Bottom' as const,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({
    visible: true,
    format: '${' + this.labelPath() + '} : ${' + this.weightValuePath() + '}',
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().tooltipSettings ?? {}),
  }));
  protected readonly resolvedSelection = computed(() => this.options().selectionSettings ?? { enable: this.selection() });
  protected readonly resolvedHighlight = computed(() => this.options().highlightSettings ?? { enable: this.selection() });
  protected readonly titleSettings = computed(() => this.options().titleSettings ?? {
    text: this.title(),
    textStyle: { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' },
  });
  protected readonly refreshKey = computed(() => String(this.rows().length) + this.layout());

  constructor() {
    applyUnboundSfOptions(this.mapRef, this.options, BOUND);
  }
}
