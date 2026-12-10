import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  BulletChartComponent,
  BulletChartLegendService,
  BulletChartModel,
  BulletChartModule,
  BulletTooltipService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export interface SfBulletRange {
  end: number;
  name?: string;
  color?: string;
  opacity?: number;
}

export interface SfBulletRow {
  value: number;
  target?: number | number[];
  category?: string;
}

const BOUND = [
  'width',
  'height',
  'theme',
  'title',
  'dataSource',
  'valueField',
  'targetField',
  'categoryField',
  'orientation',
  'minimum',
  'maximum',
  'ranges',
  'tooltip',
  'legendSettings',
  'labelStyle',
  'titleStyle',
];

@Component({
  selector: 'app-sf-bullet-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BulletChartModule, MotionWrapperComponent],
  providers: [BulletTooltipService, BulletChartLegendService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-bulletchart
        #chart
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        [theme]="theme.sfTheme()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [labelStyle]="labelStyle"
        [dataSource]="rows()"
        [valueField]="options().valueField ?? valueField()"
        [targetField]="options().targetField ?? targetField()"
        [categoryField]="options().categoryField ?? categoryField()"
        [orientation]="options().orientation ?? orientation()"
        [minimum]="options().minimum ?? minimum()"
        [maximum]="options().maximum ?? maximum()"
        [ranges]="resolvedRanges()"
        [tooltip]="resolvedTooltip()"
        [legendSettings]="resolvedLegend()"
        [valueFill]="valueFill()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfBulletChartComponent {
  protected readonly theme = inject(ThemeService);
  private readonly chartRef = viewChild<BulletChartComponent>('chart');

  readonly data = input<readonly SfBulletRow[]>([]);
  readonly valueField = input('value');
  readonly targetField = input('target');
  readonly categoryField = input('category');
  readonly ranges = input<readonly SfBulletRange[]>([]);
  readonly orientation = input<'Horizontal' | 'Vertical'>('Horizontal');
  readonly minimum = input(0);
  readonly maximum = input<number | null>(null);
  readonly title = input('');
  readonly height = input('120px');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<BulletChartModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly labelStyle = { fontFamily: CHART_FONT, size: '12px' };
  protected readonly rows = computed(() => [...(this.options().dataSource as object[] | undefined ?? this.data())]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '120px'));
  protected readonly valueFill = computed(() => chartPalette(this.theme.isDark())[0]);
  protected readonly resolvedRanges = computed(() => {
    const fromOptions = this.options().ranges;
    if (fromOptions) return fromOptions;
    const palette = chartPalette(this.theme.isDark());
    return this.ranges().map((range, index) => ({
      end: range.end,
      name: range.name ?? '',
      color: range.color ?? palette[(index + 2) % palette.length],
      opacity: range.opacity ?? 0.55,
    }));
  });
  protected readonly resolvedTooltip = computed(() => ({ enable: true, ...(this.options().tooltip ?? {}) }));
  protected readonly resolvedLegend = computed(() => ({
    visible: this.resolvedRanges().some((range) => Boolean(range.name)),
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly refreshKey = computed(() => String(this.rows().length));

  constructor() {
    applyUnboundSfOptions(this.chartRef, this.options, BOUND);
  }
}
