import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  BubbleService,
  HighlightService,
  ImageExportService,
  LegendService,
  MapsComponent,
  MapsModel,
  MapsModule,
  MapsTooltipService,
  MarkerService,
  NavigationLineService,
  PdfExportService,
  PrintService,
  SelectionService,
  ZoomService,
} from '@syncfusion/ej2-angular-maps';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export interface SfMapMarker {
  latitude?: number;
  longitude?: number;
  name?: string;
  [key: string]: unknown;
}

export interface SfMapBubble extends SfMapMarker {
  value?: number;
}

export interface SfMapColorBand {
  from?: number;
  to?: number;
  color?: string;
  value?: string;
  label?: string;
  minOpacity?: number;
  maxOpacity?: number;
}

export const SF_MAPS_NAVIGATION_PROVIDERS = [NavigationLineService];
export const SF_MAPS_SELECTION_PROVIDERS = [SelectionService, HighlightService];
export const SF_MAPS_EXPORT_PROVIDERS = [PrintService, PdfExportService, ImageExportService];

const BOUND = [
  'width',
  'height',
  'theme',
  'background',
  'layers',
  'zoomSettings',
  'legendSettings',
  'titleSettings',
  'projectionType',
];

@Component({
  selector: 'app-sf-maps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MapsModule, MotionWrapperComponent],
  providers: [MarkerService, BubbleService, LegendService, MapsTooltipService, ZoomService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-maps
        #map
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [projectionType]="options().projectionType ?? projection()"
        [zoomSettings]="resolvedZoom()"
        [legendSettings]="resolvedLegend()"
        [titleSettings]="titleSettings()"
        [layers]="resolvedLayers()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfMapsComponent {
  protected readonly theme = inject(ThemeService);
  private readonly mapRef = viewChild<MapsComponent>('map');

  /** GeoJSON object. Callers supply the shapes; this wrapper does not bundle geography. */
  readonly shapeData = input<object | null>(null);
  readonly shapePropertyPath = input('name');
  readonly data = input<readonly object[]>([]);
  readonly colorValuePath = input('');
  readonly colorMapping = input<readonly SfMapColorBand[]>([]);
  readonly markers = input<readonly SfMapMarker[]>([]);
  readonly bubbles = input<readonly SfMapBubble[]>([]);
  readonly bubbleValuePath = input('value');
  readonly tooltipValuePath = input('name');
  readonly zoom = input(true);
  readonly projection = input<'Mercator' | 'Equirectangular' | 'Miller' | 'Eckert3'>('Mercator');
  readonly title = input('');
  readonly height = input('420px');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<MapsModel>>({});

  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '420px'));
  protected readonly resolvedZoom = computed(() => this.options().zoomSettings ?? {
    enable: this.zoom(),
    zoomOnClick: true,
    doubleClickZoom: true,
    pinchZooming: true,
    toolbars: ['Zoom', 'ZoomIn', 'ZoomOut', 'Pan', 'Reset'],
  });
  protected readonly resolvedLegend = computed(() => ({
    visible: this.colorMapping().length > 0,
    position: 'Bottom' as const,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly titleSettings = computed(() => this.options().titleSettings ?? {
    text: this.title(),
    textStyle: { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' },
  });
  protected readonly resolvedLayers = computed(() => {
    if (this.options().layers?.length) return this.options().layers;
    const palette = chartPalette(this.theme.isDark());
    const markers = this.markers();
    const bubbles = this.bubbles();
    return [
      {
        shapeData: this.shapeData() ?? undefined,
        shapePropertyPath: this.shapePropertyPath(),
        dataSource: [...this.data()],
        shapeSettings: {
          fill: palette[0],
          colorValuePath: this.colorValuePath() || undefined,
          colorMapping: [...this.colorMapping()],
          border: { color: this.theme.isDark() ? '#0f172a' : '#ffffff', width: 0.5 },
        },
        markerSettings: markers.length
          ? [{
              visible: true,
              dataSource: [...markers],
              shape: 'Circle' as const,
              width: 10,
              height: 10,
              fill: palette[4],
              tooltipSettings: { visible: true, valuePath: this.tooltipValuePath() },
            }]
          : [],
        bubbleSettings: bubbles.length
          ? [{
              visible: true,
              dataSource: [...bubbles],
              valuePath: this.bubbleValuePath(),
              minRadius: 6,
              maxRadius: 18,
              fill: palette[1],
              tooltipSettings: { visible: true, valuePath: this.tooltipValuePath() },
            }]
          : [],
        tooltipSettings: {
          visible: true,
          valuePath: this.tooltipValuePath(),
          textStyle: { fontFamily: CHART_FONT, size: '12px' },
        },
      },
    ];
  });
  protected readonly refreshKey = computed(() => `${this.markers().length}:${this.bubbles().length}:${this.data().length}`);

  constructor() {
    applyUnboundSfOptions(this.mapRef, this.options, BOUND);
  }
}
