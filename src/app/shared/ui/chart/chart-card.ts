import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { CountUpDirective } from '../../motion/count-up';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import type { Delta } from './chart-model';

/**
 * Frame for a chart block: title and subtitle, an optional headline figure with a change pill,
 * filters and an action button at the top right, the chart in the middle, a footer slot below.
 *
 * Slots: `[cardFilters]` next to the action button, default content for the chart, `[cardFooter]` for a legend.
 */
@Component({
  selector: 'app-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, CountUpDirective],
  template: `
    <section class="cc ui-rise" [attr.aria-label]="title()">
      <header class="cc-head">
        <div class="cc-titles">
          <h3 class="cc-title">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="cc-sub">{{ subtitle() }}</p>
          }
        </div>
        <div class="cc-tools">
          <ng-content select="[cardFilters]" />
          @if (showAction()) {
            <app-sf-button
              variant="flat"
              size="small"
              iconCss="e-icons e-more-horizontal-1"
              [ariaLabel]="actionLabel() || copy().more"
              [stateMotion]="true"
              (clicked)="action.emit()"
            />
          }
        </div>
      </header>

      @if (value()) {
        <div class="cc-kpi">
          <strong class="cc-value" [appCountUp]="value()" [countUpDuration]="900">{{ value() }}</strong>
          @if (delta(); as change) {
            <span class="cc-delta ui-pop" [attr.data-tone]="tone()" [attr.data-direction]="change.direction">
              <svg class="cc-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 2 10.5 9h-9z" /></svg>
              {{ deltaText() }}
            </span>
            @if (deltaLabel()) {
              <span class="cc-delta-label">{{ deltaLabel() }}</span>
            }
          }
        </div>
      }

      <div class="cc-body"><ng-content /></div>
      <ng-content select="[cardFooter]" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cc {
      display: grid;
      gap: var(--space-3);
      padding: var(--space-5) var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .cc-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
    .cc-titles { display: grid; gap: var(--space-0-5); min-width: 0; }
    .cc-title { margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .cc-sub { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cc-tools { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .cc-kpi { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-3); }
    .cc-value {
      color: var(--ink);
      font-size: var(--text-2xl);
      font-weight: 800;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .cc-delta {
      --cc-tone: var(--muted);
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: 2px var(--space-2);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--cc-tone) 16%, transparent);
      color: var(--cc-tone);
      font-size: var(--text-sm);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .cc-delta[data-tone='good'] { --cc-tone: var(--good); }
    .cc-delta[data-tone='bad'] { --cc-tone: var(--bad); }
    .cc-arrow { width: 10px; height: 10px; fill: currentColor; }
    .cc-delta[data-direction='down'] .cc-arrow { transform: rotate(180deg); }
    .cc-delta[data-direction='flat'] .cc-arrow { display: none; }
    .cc-delta-label { color: var(--muted); font-size: var(--text-sm); }
    .cc-body { min-width: 0; }
  `,
})
export class ChartCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  /** Headline figure, already formatted. Leave empty to hide the figure row. */
  readonly value = input('');
  readonly delta = input<Delta | null>(null);
  /** Text after the change pill, for example "vs last week". */
  readonly deltaLabel = input('');
  /** For costs and errors, where going down is the good direction. */
  readonly invertTone = input(false);
  readonly showAction = input(true);
  readonly actionLabel = input('');

  readonly action = output<void>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { more: t('chartMore') };
  });

  protected readonly deltaText = computed(() => {
    const change = this.delta();
    if (!change) return '';
    const sign = change.percent > 0 ? '+' : '';
    return `${sign}${change.percent}%`;
  });

  protected readonly tone = computed(() => {
    const change = this.delta();
    if (!change || change.direction === 'flat') return 'flat';
    const positive = change.direction === 'up';
    return positive !== this.invertTone() ? 'good' : 'bad';
  });
}
