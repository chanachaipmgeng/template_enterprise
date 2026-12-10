import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  AnnotationsService,
  CircularGaugeComponent,
  CircularGaugeModel,
  CircularGaugeModule,
  GaugeTooltipService,
  ImageExportService,
  LegendService,
  PdfExportService,
  PrintService,
} from '@syncfusion/ej2-angular-circulargauge';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export interface SfArcGaugeRange {
  start?: number;
  end: number;
  color?: string;
}

/** Tooltip, legend, and image export stay off the default injector. Center-label annotations are included. */
export const SF_ARC_GAUGE_TOOLTIP_PROVIDERS = [GaugeTooltipService];
export const SF_ARC_GAUGE_LEGEND_PROVIDERS = [LegendService];
export const SF_ARC_GAUGE_EXPORT_PROVIDERS = [PrintService, PdfExportService, ImageExportService];

const BOUND = ['width', 'height', 'theme', 'background', 'axes', 'centerY', 'moveToCenter', 'animationDuration', 'title', 'titleStyle'];

@Component({
  selector: 'app-sf-arc-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CircularGaugeModule, MotionWrapperComponent],
  providers: [AnnotationsService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="value()">
      <ejs-circulargauge
        #gauge
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="options().height ?? height()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [centerY]="options().centerY ?? '60%'"
        [moveToCenter]="options().moveToCenter ?? true"
        [animationDuration]="resolvedAnimation()"
        [title]="options().title ?? ''"
        [titleStyle]="titleStyle"
        [axes]="resolvedAxes()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfArcGaugeComponent {
  protected readonly theme = inject(ThemeService);
  private readonly gaugeRef = viewChild<CircularGaugeComponent>('gauge');

  readonly value = input(0);
  readonly minimum = input(0);
  readonly maximum = input(100);
  readonly startAngle = input(200);
  readonly endAngle = input(160);
  readonly ranges = input<readonly SfArcGaugeRange[]>([]);
  /** HTML or text drawn in the middle of the arc. */
  readonly centerLabel = input('');
  readonly height = input('240px');
  readonly animationDuration = input(800);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<CircularGaugeModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };

  protected readonly resolvedAnimation = computed(() =>
    isMotionOff(this.motion()) ? 0 : (this.options().animationDuration ?? this.animationDuration()),
  );

  protected readonly resolvedAxes = computed(() => {
    const axes = this.options().axes;
    if (axes?.length) return axes;
    const palette = chartPalette(this.theme.isDark());
    const label = this.centerLabel();
    return [
      {
        minimum: this.minimum(),
        maximum: this.maximum(),
        startAngle: this.startAngle(),
        endAngle: this.endAngle(),
        radius: '90%',
        labelStyle: { font: { fontFamily: CHART_FONT, size: '12px' }, position: 'Inside' },
        majorTicks: { height: 8, width: 1, offset: 4 },
        minorTicks: { height: 0 },
        lineStyle: { width: 0 },
        ranges: this.ranges().map((range, index) => ({
          start: range.start ?? this.minimum(),
          end: range.end,
          color: range.color ?? palette[(index + 1) % palette.length],
          radius: '100%',
          roundedCornerRadius: 8,
        })),
        pointers: [
          {
            type: 'RangeBar',
            value: this.value(),
            radius: '100%',
            pointerWidth: 14,
            color: palette[0],
            roundedCornerRadius: 10,
            animation: { enable: !isMotionOff(this.motion()), duration: this.resolvedAnimation() },
          },
        ],
        annotations: label
          ? [{ content: label, angle: 0, radius: '0%', zIndex: '1' }]
          : [],
      },
    ];
  });

  constructor() {
    applyUnboundSfOptions(this.gaugeRef, this.options, BOUND);
  }
}

function isMotionOff(motion: MotionInput): boolean {
  if (motion === false || motion === 'none') return true;
  return typeof motion === 'object' && motion != null && Boolean(motion.disabled);
}
