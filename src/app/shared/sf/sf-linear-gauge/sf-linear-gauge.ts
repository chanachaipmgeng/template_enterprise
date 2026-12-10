import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  AnnotationsService,
  GaugeTooltipService,
  ImageExportService,
  LinearGaugeComponent,
  LinearGaugeModel,
  LinearGaugeModule,
  PdfExportService,
  PointerModel,
  PrintService,
  RangeModel,
} from '@syncfusion/ej2-angular-lineargauge';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfLinearPointerType = 'Bar' | 'Marker';
export type SfLinearOrientation = 'Horizontal' | 'Vertical';

export interface SfLinearGaugePointer {
  value: number;
  type?: SfLinearPointerType;
  color?: string;
  offset?: string;
}

export const SF_LINEAR_GAUGE_TOOLTIP_PROVIDERS = [GaugeTooltipService];
export const SF_LINEAR_GAUGE_EXPORT_PROVIDERS = [PrintService, PdfExportService, ImageExportService];

const BOUND = [
  'width',
  'height',
  'theme',
  'background',
  'orientation',
  'axes',
  'annotations',
  'animationDuration',
  'title',
  'titleStyle',
];

@Component({
  selector: 'app-sf-linear-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LinearGaugeModule, MotionWrapperComponent],
  providers: [AnnotationsService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-lineargauge
        #gauge
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="options().height ?? height()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [orientation]="options().orientation ?? orientation()"
        [animationDuration]="resolvedAnimation()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [axes]="resolvedAxes()"
        [annotations]="resolvedAnnotations()"
      />
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfLinearGaugeComponent {
  protected readonly theme = inject(ThemeService);
  private readonly gaugeRef = viewChild<LinearGaugeComponent>('gauge');

  readonly value = input(0);
  readonly minimum = input(0);
  readonly maximum = input(100);
  readonly orientation = input<SfLinearOrientation>('Horizontal');
  readonly pointerType = input<SfLinearPointerType>('Bar');
  readonly pointers = input<readonly SfLinearGaugePointer[]>([]);
  readonly ranges = input<readonly RangeModel[]>([]);
  readonly annotations = input<readonly object[]>([]);
  readonly dragPointer = input(false);
  readonly title = input('');
  readonly height = input('140px');
  readonly animationDuration = input(800);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<LinearGaugeModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly resolvedAnimation = computed(() =>
    isMotionOff(this.motion()) ? 0 : (this.options().animationDuration ?? this.animationDuration()),
  );
  protected readonly resolvedAnnotations = computed(() => this.options().annotations ?? [...this.annotations()]);
  protected readonly resolvedAxes = computed(() => {
    const axes = this.options().axes;
    if (axes?.length) return axes;
    const palette = chartPalette(this.theme.isDark());
    return [
      {
        minimum: this.minimum(),
        maximum: this.maximum(),
        opposedPosition: false,
        labelStyle: { font: { fontFamily: CHART_FONT, size: '12px' } },
        majorTicks: { height: 10, interval: Math.max(1, (this.maximum() - this.minimum()) / 5) },
        minorTicks: { height: 5 },
        line: { width: 0 },
        ranges: [...this.ranges()],
        pointers: this.pointerModels(palette[0]),
        enableDrag: this.dragPointer(),
      },
    ];
  });
  protected readonly refreshKey = computed(() => `${this.value()}:${this.orientation()}`);

  constructor() {
    applyUnboundSfOptions(this.gaugeRef, this.options, BOUND);
  }

  private pointerModels(color: string): PointerModel[] {
    const extra = this.pointers();
    const source = extra.length
      ? extra
      : [{ value: this.value(), type: this.pointerType(), color }];
    return source.map((pointer) => ({
      value: pointer.value,
      type: pointer.type ?? 'Bar',
      color: pointer.color ?? color,
      offset: pointer.offset ?? (pointer.type === 'Marker' ? '0' : '-10'),
      markerType: 'InvertedTriangle',
      height: pointer.type === 'Marker' ? 12 : 16,
      width: pointer.type === 'Marker' ? 12 : 16,
      animationDuration: this.resolvedAnimation(),
    }));
  }
}

function isMotionOff(motion: MotionInput): boolean {
  if (motion === false || motion === 'none') return true;
  return typeof motion === 'object' && motion != null && Boolean(motion.disabled);
}
