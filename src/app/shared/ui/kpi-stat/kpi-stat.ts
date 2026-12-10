import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { SparklineComponent, SparklineModule, SparklineTooltipService } from '@syncfusion/ej2-angular-charts';
import { BadgeTone, badgeToneClass } from '../badge';
import { BentoSpotlightDirective } from '../../motion/bento-spotlight.directive';
import { CountUpDirective } from '../../motion/count-up';
import { MotionGlowTone, MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type KpiAccent = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'teal' | 'violet' | 'coral';
export type KpiLayout = 'stack' | 'icon-start' | 'icon-end';
export type KpiTrendDirection = 'up' | 'down' | 'flat';
export type KpiSparklineType = 'Line' | 'Area' | 'Column' | 'WinLoss';
export type KpiSparklinePoint = { x: string | number; y: number };
export type KpiSparklineData = number[] | readonly KpiSparklinePoint[];

const ACCENT_SPARK: Record<KpiAccent, string> = {
  default: '#4c68e5',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#f43f5e',
  info: '#0ea5e9',
  teal: '#14b8a6',
  violet: '#8b5cf6',
  coral: '#f97316',
};

let nextSparkId = 1;

@Component({
  selector: 'app-kpi-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SparklineModule, CountUpDirective, BentoSpotlightDirective, MotionWrapperComponent],
  providers: [SparklineTooltipService],
  template: `
    <app-motion-wrapper
      [config]="motion()"
      variant="scale-glass"
      [refreshKey]="value()"
      [glowTone]="glow()"
      [delay]="delay()"
    >
      <article
        class="e-card kpi kpi-stat bento-obsidian-panel"
        appBentoSpotlight
        [attr.data-accent]="accent()"
        [attr.data-layout]="layout()"
      >
        <div class="kpi__top">
          <div class="kpi__caption">
            <span class="fine kpi__title">{{ title() }}</span>
            @if (badge() || trendValue()) {
              <span class="kpi__chips">
                @if (badge()) {
                  <span [class]="badgeClass()">{{ badge() }}</span>
                }
                @if (trendValue()) {
                  <span [class]="trendClass()">{{ trendValue() }}</span>
                }
              </span>
            }
          </div>
          @if (iconCss() && layout() !== 'stack') {
            <span class="kpi__icon" aria-hidden="true"><span [class]="iconCss()"></span></span>
          }
        </div>
        <strong class="tabular-nums" [appCountUp]="value()">{{ value() }}</strong>
        @if (progress() != null) {
          <span class="kpi__track" role="progressbar" [attr.aria-valuenow]="progress()" aria-valuemin="0" aria-valuemax="100">
            <span class="kpi__fill" [style.width.%]="progress()"></span>
          </span>
        }
        @if (hasSparkline()) {
          <div #sparkHost class="kpi__spark">
            <ejs-sparkline
              [id]="sparkId"
              [dataSource]="sparkPoints()"
              [type]="sparklineType()"
              [valueType]="sparkValueType()"
              xName="x"
              yName="y"
              height="44px"
              [width]="sparkWidth()"
              [fill]="sparkFill()"
              [lineWidth]="2"
              [tooltipSettings]="sparkTooltip"
            />
          </div>
        }
        @if (trendLabel() || hint()) {
          <span class="fine">{{ trendLabel() || hint() }}</span>
        }
      </article>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-width: 0; height: 100%; }
    .kpi { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; min-height: 124px; }
    .kpi__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
    .kpi[data-layout='icon-start'] .kpi__top { flex-direction: row-reverse; justify-content: flex-end; }
    .kpi__caption { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .kpi__chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .kpi strong { font-size: 28px; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .kpi__icon {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      background: color-mix(in srgb, var(--kpi-accent, var(--primary)) 16%, transparent);
      color: var(--kpi-accent, var(--primary-bright));
    }
    .kpi[data-accent='success'] { --kpi-accent: var(--good); }
    .kpi[data-accent='warning'] { --kpi-accent: var(--amber); }
    .kpi[data-accent='danger'] { --kpi-accent: var(--bad); }
    .kpi[data-accent='teal'] { --kpi-accent: var(--teal); }
    .kpi[data-accent='violet'] { --kpi-accent: var(--violet); }
    .kpi[data-accent='coral'] { --kpi-accent: var(--coral); }
    .kpi[data-accent='info'] { --kpi-accent: var(--cyan); }
    .kpi[data-accent='success'] strong,
    .kpi[data-accent='warning'] strong,
    .kpi[data-accent='danger'] strong,
    .kpi[data-accent='teal'] strong,
    .kpi[data-accent='violet'] strong,
    .kpi[data-accent='coral'] strong,
    .kpi[data-accent='info'] strong { color: var(--kpi-accent); }
    .kpi__track { display: block; height: 6px; border-radius: 999px; background: var(--surface-track); overflow: hidden; }
    .kpi__fill { display: block; height: 100%; border-radius: inherit; background: var(--kpi-accent, #3b60dc); transition: width var(--dur-base) var(--ease-nordic); }
    .kpi__spark { min-height: 44px; min-width: 0; }
  `,
})
export class KpiStatCardComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly sparkId = `kpi-spark-${nextSparkId++}`;
  protected readonly sparkWidth = signal('100%');
  protected readonly sparkTooltip = { visible: true, format: '${x} : ${y}' };

  @ViewChild(SparklineComponent) private sparkline?: SparklineComponent;
  @ViewChild('sparkHost') private sparkHost?: ElementRef<HTMLElement>;

  readonly title = input('');
  readonly value = input<string | number>('');
  readonly hint = input('');
  readonly badge = input('');
  readonly badgeTone = input<BadgeTone>('info');
  readonly iconCss = input('');
  readonly accent = input<KpiAccent>('default');
  readonly layout = input<KpiLayout>('stack');
  readonly trendValue = input('');
  readonly trendDirection = input<KpiTrendDirection>('flat');
  readonly trendLabel = input('');
  readonly progress = input<number | null>(null);
  readonly sparklineData = input<KpiSparklineData | null>(null);
  readonly sparklineType = input<KpiSparklineType>('Area');
  readonly motion = input<MotionInput>(undefined);
  readonly delay = input<number | undefined>(undefined);

  protected readonly glow = computed<MotionGlowTone>(() => {
    switch (this.accent()) {
      case 'success':
      case 'teal':
        return 'good';
      case 'warning':
      case 'coral':
        return 'warning';
      case 'danger':
        return 'danger';
      case 'violet':
        return 'ai';
      default:
        return 'primary';
    }
  });

  protected readonly sparkPoints = computed<KpiSparklinePoint[]>(() => {
    const raw = this.sparklineData();
    if (!raw || raw.length === 0) return [];
    if (typeof raw[0] === 'number') {
      return (raw as number[]).map((y, index) => ({ x: index + 1, y }));
    }
    return [...(raw as readonly KpiSparklinePoint[])];
  });

  ngAfterViewInit(): void {
    const host = this.sparkHost?.nativeElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => this.refreshSpark());
    observer.observe(host);
    this.destroyRef.onDestroy(() => observer.disconnect());
    this.refreshSpark();
  }

  protected hasSparkline(): boolean {
    return this.sparkPoints().length > 0;
  }

  protected sparkValueType(): 'Numeric' | 'Category' {
    return this.sparkPoints().some((point) => typeof point.x === 'string') ? 'Category' : 'Numeric';
  }

  protected sparkFill(): string {
    if (this.trendDirection() === 'up') return '#34d399';
    if (this.trendDirection() === 'down') return '#fb7185';
    return ACCENT_SPARK[this.accent()];
  }

  protected badgeClass(): string {
    return badgeToneClass(this.badgeTone());
  }

  protected trendClass(): string {
    const tone = this.trendDirection() === 'up' ? 'success' : this.trendDirection() === 'down' ? 'danger' : 'secondary';
    return badgeToneClass(tone);
  }

  private refreshSpark(): void {
    const host = this.sparkHost?.nativeElement;
    const spark = this.sparkline;
    if (!host || !spark || spark.isDestroyed || !this.hasSparkline()) return;
    const width = Math.max(80, Math.floor(host.clientWidth));
    const next = `${width}px`;
    this.sparkWidth.set(next);
    spark.width = next;
    spark.height = '44px';
    spark.refresh();
  }
}
