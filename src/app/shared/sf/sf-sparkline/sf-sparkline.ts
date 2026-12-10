import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import {
  SparklineComponent,
  SparklineModel,
  SparklineModule,
  SparklineTooltipService,
  SparklineType,
  SparklineValueType,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { resolveChartFill } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfSparklineType = SparklineType;
export type SfSparklinePoint = { x: string | number | Date; y: number };
export type SfSparklineData = readonly number[] | readonly SfSparklinePoint[];

export interface SfSparklineRangeBand {
  start: number;
  end: number;
  color?: string;
  opacity?: number;
}

let nextSparklineId = 1;

const BOUND = [
  'id',
  'width',
  'height',
  'theme',
  'type',
  'valueType',
  'dataSource',
  'xName',
  'yName',
  'fill',
  'lineWidth',
  'markerSettings',
  'rangeBandSettings',
  'tooltipSettings',
];

@Component({
  selector: 'app-sf-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SparklineModule, MotionWrapperComponent],
  providers: [SparklineTooltipService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none" [refreshKey]="refreshKey()">
      <div #host class="sf-sparkline">
        <ejs-sparkline
          #spark
          [id]="sparkDomId"
          [width]="widthPx()"
          [height]="height()"
          [theme]="theme.sfTheme()"
          [dataSource]="points()"
          [type]="options().type ?? type()"
          [valueType]="options().valueType ?? valueTypeResolved()"
          xName="x"
          yName="y"
          [fill]="resolvedFill()"
          [lineWidth]="options().lineWidth ?? lineWidth()"
          [markerSettings]="resolvedMarkers()"
          [rangeBandSettings]="resolvedBand()"
          [tooltipSettings]="resolvedTooltip()"
        />
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host, .sf-sparkline { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfSparklineComponent implements AfterViewInit, OnDestroy {
  protected readonly theme = inject(ThemeService);
  protected readonly sparkDomId = `sf-sparkline-${nextSparklineId++}`;
  private readonly sparkRef = viewChild<SparklineComponent>('spark');

  @ViewChild('host') private host?: ElementRef<HTMLElement>;
  @ViewChild('spark') private spark?: SparklineComponent;

  readonly data = input<SfSparklineData>([]);
  readonly type = input<SfSparklineType>('Line');
  readonly valueType = input<SparklineValueType | null>(null);
  readonly height = input('44px');
  readonly fill = input('#4c68e5');
  readonly lineWidth = input(2);
  readonly markers = input(false);
  readonly rangeBand = input<SfSparklineRangeBand | null>(null);
  readonly tooltip = input(true);
  /** Layout parents measure the sparkline, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<SparklineModel>>({});

  protected readonly points = computed<SfSparklinePoint[]>(() => {
    const raw = this.data();
    if (!raw.length) return [];
    if (typeof raw[0] === 'number') {
      return (raw as readonly number[]).map((y, index) => ({ x: index + 1, y }));
    }
    return [...(raw as readonly SfSparklinePoint[])];
  });
  protected readonly valueTypeResolved = computed<SparklineValueType>(() => {
    const explicit = this.valueType();
    if (explicit) return explicit;
    return this.points().some((point) => typeof point.x === 'string') ? 'Category' : 'Numeric';
  });
  protected readonly resolvedFill = computed(() => resolveChartFill(this.options().fill ?? this.fill(), this.theme.isDark()) ?? this.fill());
  protected readonly resolvedMarkers = computed(() => this.options().markerSettings ?? {
    visible: this.markers() ? ['All'] : [],
    size: 6,
  });
  protected readonly resolvedBand = computed(() => {
    if (this.options().rangeBandSettings) return this.options().rangeBandSettings;
    const band = this.rangeBand();
    if (!band) return [];
    return [{ startRange: band.start, endRange: band.end, color: band.color ?? '#94a3b8', opacity: band.opacity ?? 0.25 }];
  });
  protected readonly resolvedTooltip = computed(() => this.options().tooltipSettings ?? {
    visible: this.tooltip(),
    format: '${x} : ${y}',
  });
  protected readonly widthPx = computed(() => this.options().width ?? '100%');
  protected readonly refreshKey = computed(() => String(this.points().length) + this.type());

  private resizeObserver?: ResizeObserver;

  constructor() {
    applyUnboundSfOptions(this.sparkRef, this.options, BOUND);
  }

  ngAfterViewInit(): void {
    const host = this.host?.nativeElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.refresh());
    this.resizeObserver.observe(host);
    this.refresh();
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private refresh(): void {
    const host = this.host?.nativeElement;
    const spark = this.spark;
    if (!host || !spark || spark.isDestroyed || !this.points().length || this.options().width) return;
    const width = Math.max(48, Math.floor(host.clientWidth));
    spark.width = `${width}px`;
    spark.height = this.height();
    spark.refresh();
  }
}
