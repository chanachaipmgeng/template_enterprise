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
  PointerModel,
  PrintService,
  RangeModel,
} from '@syncfusion/ej2-angular-circulargauge';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfCircularPointerType = 'Needle' | 'Marker' | 'RangeBar';

export interface SfCircularGaugePointer {
  value: number;
  type?: SfCircularPointerType;
  color?: string;
  radius?: string;
  pointerWidth?: number;
}

export const SF_CIRCULAR_GAUGE_TOOLTIP_PROVIDERS = [GaugeTooltipService];
export const SF_CIRCULAR_GAUGE_LEGEND_PROVIDERS = [LegendService];
export const SF_CIRCULAR_GAUGE_EXPORT_PROVIDERS = [PrintService, PdfExportService, ImageExportService];

const BOUND = [
  'width',
  'height',
  'theme',
  'background',
  'axes',
  'enablePointerDrag',
  'animationDuration',
  'legendSettings',
  'tooltip',
  'title',
  'titleStyle',
];

@Component({
  selector: 'app-sf-circular-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CircularGaugeModule, MotionWrapperComponent],
  providers: [AnnotationsService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-circulargauge
        #gauge
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="options().height ?? height()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [animationDuration]="resolvedAnimation()"
        [enablePointerDrag]="options().enablePointerDrag ?? dragPointer()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [legendSettings]="resolvedLegend()"
        [tooltip]="resolvedTooltip()"
        [axes]="resolvedAxes()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfCircularGaugeComponent {
  protected readonly theme = inject(ThemeService);
  private readonly gaugeRef = viewChild<CircularGaugeComponent>('gauge');

  readonly value = input(0);
  readonly minimum = input(0);
  readonly maximum = input(100);
  readonly pointerType = input<SfCircularPointerType>('Needle');
  readonly pointers = input<readonly SfCircularGaugePointer[]>([]);
  readonly ranges = input<readonly RangeModel[]>([]);
  readonly annotations = input<readonly object[]>([]);
  readonly dragPointer = input(false);
  readonly title = input('');
  readonly height = input('280px');
  readonly animationDuration = input(800);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<CircularGaugeModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly resolvedAnimation = computed(() =>
    isMotionOff(this.motion()) ? 0 : (this.options().animationDuration ?? this.animationDuration()),
  );
  protected readonly resolvedLegend = computed(() => ({
    visible: false,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({ enable: false, ...(this.options().tooltip ?? {}) }));
  protected readonly resolvedAxes = computed(() => {
    const axes = this.options().axes;
    if (axes?.length) return axes;
    const palette = chartPalette(this.theme.isDark());
    const pointers = this.pointerModels(palette[0]);
    return [
      {
        minimum: this.minimum(),
        maximum: this.maximum(),
        radius: '80%',
        startAngle: 210,
        endAngle: 150,
        labelStyle: { font: { fontFamily: CHART_FONT, size: '12px' } },
        majorTicks: { height: 10, width: 1 },
        minorTicks: { height: 5 },
        ranges: [...this.ranges()],
        pointers,
        annotations: [...this.annotations()],
        enableDrag: this.dragPointer(),
      },
    ];
  });
  protected readonly refreshKey = computed(() => `${this.value()}:${this.pointers().length}`);

  constructor() {
    applyUnboundSfOptions(this.gaugeRef, this.options, BOUND);
  }

  private pointerModels(color: string): PointerModel[] {
    const extra = this.pointers();
    if (extra.length) {
      return extra.map((pointer) => ({
        value: pointer.value,
        type: pointer.type ?? 'Needle',
        color: pointer.color ?? color,
        radius: pointer.radius ?? '70%',
        pointerWidth: pointer.pointerWidth ?? 8,
        animation: { enable: !isMotionOff(this.motion()), duration: this.resolvedAnimation() },
      }));
    }
    return [
      {
        value: this.value(),
        type: this.pointerType(),
        color,
        radius: this.pointerType() === 'Needle' ? '70%' : '100%',
        pointerWidth: this.pointerType() === 'RangeBar' ? 12 : 8,
        needleTail: { length: '18%' },
        cap: { radius: 8, color },
        animation: { enable: !isMotionOff(this.motion()), duration: this.resolvedAnimation() },
      },
    ];
  }
}

function isMotionOff(motion: MotionInput): boolean {
  if (motion === false || motion === 'none') return true;
  return typeof motion === 'object' && motion != null && Boolean(motion.disabled);
}
