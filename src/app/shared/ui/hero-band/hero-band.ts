import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { CountUpDirective } from '../../motion/count-up';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { BreadcrumbComponent, BreadcrumbItem } from '../breadcrumb/breadcrumb';

export interface HeroBandMetric {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
}

@Component({
  selector: 'app-hero-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, MotionWrapperComponent, BreadcrumbComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="slide-in" [refreshKey]="refreshSignature()">
    <section class="hero-band" [attr.aria-label]="resolvedLabel()">
      <div class="hero-band__copy">
        @if (crumbs().length) {
          <app-breadcrumb class="hero-band__crumb" [items]="crumbs()" />
        } @else if (crumb()) {
          <p class="hero-band__crumb">{{ crumb() }}</p>
        }
        <div class="hero-band__title-row">
          <span class="hero-band__dot" aria-hidden="true"></span>
          <div class="hero-band__title">
            <h1>{{ title() }}</h1>
            <span class="hero-band__line" aria-hidden="true"></span>
          </div>
          @if (badge()) {
            <span class="hero-band__badge">{{ badge() }}</span>
          }
        </div>
        @if (subtitle()) {
          <p class="fine">{{ subtitle() }}</p>
        }
      </div>
      @if (metrics().length) {
        <div class="hero-band__metrics">
          @for (metric of metrics(); track metric.label) {
            <div class="hero-band__metric">
              <span class="fine">{{ metric.label }}</span>
              <strong class="tabular-nums" [appCountUp]="metric.value">{{ metric.value }}</strong>
              @if (metric.unit) {
                <span class="fine">{{ metric.unit }}</span>
              }
            </div>
          }
        </div>
      }
      <div class="hero-band__actions">
        <ng-content />
      </div>
    </section>
    </app-motion-wrapper>
  `,
  styles: `
    .hero-band {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-4, var(--space-4));
      align-items: flex-end;
      justify-content: space-between;
      padding: var(--space-5) var(--space-5);
      border-radius: var(--radius-panel);
      border: 1px solid color-mix(in srgb, var(--on-primary) 22%, transparent);
      background:
        radial-gradient(60% 140% at 92% 0%, color-mix(in srgb, var(--on-primary) 20%, transparent), transparent 62%),
        linear-gradient(
          135deg,
          var(--brand-1) 0%,
          var(--brand-3) 58%,
          var(--brand-2) 100%
        );
      color: var(--on-primary);
      box-shadow:
        0 18px 38px -18px color-mix(in srgb, var(--brand-3) 60%, transparent),
        inset 0 1px 0 color-mix(in srgb, var(--on-primary) 30%, transparent);
      transition: background calc(var(--ui-dur) * 1.8) var(--ui-ease);
    }
    .hero-band__crumb { margin: 0 0 var(--space-1); opacity: 0.82; font-size: var(--text-sm, 12px); display: block; }
    .hero-band__title-row { display: flex; align-items: center; gap: var(--space-2); }
    .hero-band__title { position: relative; padding-bottom: var(--space-1); }
    h1 { margin: 0; font-size: var(--text-2xl, 24px); line-height: var(--leading-tight, 1.2); }
    .hero-band__dot {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-pill);
      background: var(--ai-accent);
      box-shadow: 0 0 12px color-mix(in srgb, var(--ai-accent) 70%, transparent);
    }
    .hero-band__badge {
      font-size: var(--text-sm, 12px);
      padding: var(--space-0-5) var(--space-2);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--on-primary) 16%, transparent);
    }
    .fine { color: color-mix(in srgb, var(--on-primary) 82%, transparent); }
    .hero-band__metrics { display: flex; gap: var(--space-4); }
    .hero-band__metric { display: flex; flex-direction: column; min-width: 72px; }
    .hero-band__metric strong { font-size: var(--text-2xl); font-variant-numeric: tabular-nums; }
    .hero-band__actions { display: flex; gap: var(--space-2); align-items: center; }
    /* Quiet buttons (outline, flat) sit on the gradient, so they borrow its on-primary ink instead of the page ink. */
    :host-context(html:not([data-shell-layout='floating'])) .hero-band__actions ::ng-deep .e-btn:is(.e-outline, .e-flat):not(.e-primary):not(.e-success):not(.e-danger):not(.e-warning) {
      border-color: color-mix(in srgb, var(--on-primary) 55%, transparent);
      color: var(--on-primary);
      background: transparent;
    }
    :host-context(html:not([data-shell-layout='floating'])) .hero-band__actions ::ng-deep .e-btn:is(.e-outline, .e-flat):not(.e-primary):not(.e-success):not(.e-danger):not(.e-warning):hover:not(:disabled) {
      background: color-mix(in srgb, var(--on-primary) 16%, transparent);
      color: var(--on-primary);
    }
    /* Floating layout (Sylva overview): a greeting heading with the accent underline, not a banner. */
    :host-context(html[data-shell-layout='floating']) .hero-band {
      padding: var(--space-1) 0 var(--space-2);
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: var(--ink);
    }
    :host-context(html[data-shell-layout='floating']) h1 {
      font-size: calc(var(--text-2xl) * 1.15);
      letter-spacing: -0.02em;
    }
    :host-context(html[data-shell-layout='floating']) .fine { color: var(--muted); }
    /* The floating header already shows "workspace / page", so the in-page crumb would repeat it. */
    :host-context(html[data-shell-layout='floating']) .hero-band__crumb { display: none; }
    :host-context(html[data-shell-layout='floating']) .hero-band__badge {
      background: color-mix(in srgb, var(--primary) 16%, transparent);
      color: var(--ink);
    }
  `,
})
export class HeroBandComponent {
  readonly badge = input('');
  readonly title = input('');
  readonly subtitle = input('');
  readonly crumb = input('');
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly metrics = input<readonly HeroBandMetric[]>([]);
  readonly ariaLabel = input('');
  readonly motion = input<MotionInput>('slide-in');

  protected readonly resolvedLabel = computed(() => this.ariaLabel() || (localeSignal(), t('heroBandLabel')));

  protected readonly refreshSignature = computed(
    () => `${this.title()}:${this.badge()}:${this.metrics().map((metric) => metric.value).join('|')}`,
  );
}
