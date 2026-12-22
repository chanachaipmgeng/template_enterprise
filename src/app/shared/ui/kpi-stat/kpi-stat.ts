import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ThemeService } from '../../../core/theme.service';
import { chartPalette } from '../../sf/chart-template';
import { SfBadgeComponent } from '../../sf/sf-badge/sf-badge';
import { SfProgressBarComponent, SfProgressTone } from '../../sf/sf-progress-bar/sf-progress-bar';
import { SfSparklineComponent } from '../../sf/sf-sparkline/sf-sparkline';
import { BadgeTone } from '../badge';
import { BentoSpotlightDirective } from '../../motion/bento-spotlight.directive';
import { CountUpDirective } from '../../motion/count-up';
import { MotionGlowTone, MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type KpiAccent = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'teal' | 'violet' | 'coral';
export type KpiLayout = 'stack' | 'icon-start' | 'icon-end';
export type KpiTrendDirection = 'up' | 'down' | 'flat';
export type KpiSparklineType = 'Line' | 'Area' | 'Column' | 'WinLoss';
export type KpiSparklinePoint = { x: string | number; y: number };
export type KpiSparklineData = number[] | readonly KpiSparklinePoint[];

/** Index into the chart palette, so the trend line follows the same colors as the charts. */
const ACCENT_PALETTE: Record<KpiAccent, number> = {
  default: 0,
  success: 4,
  warning: 2,
  danger: 5,
  info: 6,
  teal: 1,
  violet: 3,
  coral: 7,
};

@Component({
  selector: 'app-kpi-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSparklineComponent, SfBadgeComponent, SfProgressBarComponent, CountUpDirective, BentoSpotlightDirective, MotionWrapperComponent],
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
                  <app-sf-badge [text]="badge()" [tone]="badgeTone()" motion="none" />
                }
                @if (trendValue()) {
                  <app-sf-badge [text]="trendValue()" [tone]="trendTone()" motion="none" />
                }
              </span>
            }
          </div>
          @if (iconCss() && layout() !== 'stack') {
            <span class="kpi__icon" aria-hidden="true"><span [class]="iconCss()"></span></span>
          }
        </div>
        <strong class="tabular-nums" [appCountUp]="value()">{{ value() }}</strong>
        @if (progress() !== null && progress() !== undefined) {
          <div class="kpi__meter">
            <app-sf-progress-bar [value]="progress() ?? 0" kind="Linear" height="12px" [showLabel]="false" [tone]="progressTone()" motion="none" />
          </div>
        }
        @if (hasSparkline()) {
          <div class="kpi__spark">
            <app-sf-sparkline
              [data]="sparklineData() ?? []"
              [type]="sparklineType()"
              height="44px"
              [fill]="sparkFill()"
              [lineWidth]="2"
              [tooltip]="true"
              motion="none"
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
    .kpi {
      display: flex;
      flex-direction: column;
      gap: var(--space-1-5);
      padding: var(--space-3-5) var(--space-4);
      min-height: 124px;
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      transition:
        box-shadow var(--ui-dur) var(--ui-ease),
        border-color var(--ui-dur) var(--ui-ease);
    }
    .kpi:hover { box-shadow: var(--shadow-card-hover); }
    .kpi__icon, .kpi strong { transition: color var(--ui-dur) var(--ui-ease), background-color var(--ui-dur) var(--ui-ease); }
    .kpi__top { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2-5); }
    .kpi[data-layout='icon-start'] .kpi__top { flex-direction: row-reverse; justify-content: flex-end; }
    .kpi__caption { display: flex; flex-direction: column; gap: var(--space-1-5); min-width: 0; }
    .kpi__chips { display: flex; flex-wrap: wrap; gap: var(--space-1-5); }
    .kpi strong { font-size: var(--text-2xl); line-height: 1.1; font-variant-numeric: tabular-nums; }
    .kpi__icon {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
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
    .kpi__spark { min-height: 44px; min-width: 0; }
  `,
})
export class KpiStatCardComponent {
  private readonly theme = inject(ThemeService);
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

  protected hasSparkline(): boolean {
    const raw = this.sparklineData();
    return !!raw && raw.length > 0;
  }

  protected sparkFill(): string {
    const palette = chartPalette(this.theme.isDark());
    if (this.trendDirection() === 'up') return palette[ACCENT_PALETTE.success];
    if (this.trendDirection() === 'down') return palette[ACCENT_PALETTE.danger];
    return palette[ACCENT_PALETTE[this.accent()]];
  }

  protected readonly trendTone = computed<BadgeTone>(() =>
    this.trendDirection() === 'up' ? 'success' : this.trendDirection() === 'down' ? 'danger' : 'secondary',
  );

  protected readonly progressTone = computed<SfProgressTone>(() => {
    switch (this.accent()) {
      case 'success':
      case 'teal':
        return 'Success';
      case 'warning':
      case 'coral':
        return 'Warning';
      case 'danger':
        return 'Danger';
      default:
        return 'Info';
    }
  });
}
