import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CountUpDirective } from '../../motion/count-up';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { BreadcrumbComponent, BreadcrumbItem } from '../breadcrumb/breadcrumb';

export type HeroBandAccent = 'primary' | 'teal' | 'violet' | 'amber' | 'emerald' | 'rose' | 'cyan';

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
    <section class="hero-band" [attr.aria-label]="ariaLabel()">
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
      gap: var(--space-4, 16px);
      align-items: flex-end;
      justify-content: space-between;
      padding: 18px 20px;
      border-radius: var(--radius-panel);
      background: linear-gradient(
        135deg,
        var(--brand-1) 0%,
        var(--brand-3) 58%,
        var(--brand-2) 100%
      );
      color: #fff;
      box-shadow: var(--shadow-card);
      transition: background var(--dur-slow, 320ms) var(--ease-crisp, ease);
    }
    .hero-band__crumb { margin: 0 0 4px; opacity: 0.82; font-size: var(--text-sm, 12px); display: block; }
    .hero-band__title-row { display: flex; align-items: center; gap: 8px; }
    .hero-band__title { position: relative; padding-bottom: 5px; }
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
      padding: 2px 8px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, #fff 16%, transparent);
    }
    .fine { color: color-mix(in srgb, #fff 82%, transparent); }
    .hero-band__metrics { display: flex; gap: 16px; }
    .hero-band__metric { display: flex; flex-direction: column; min-width: 72px; }
    .hero-band__metric strong { font-size: 28px; font-variant-numeric: tabular-nums; }
    .hero-band__actions { display: flex; gap: 8px; align-items: center; }
  `,
})
export class HeroBandComponent {
  readonly badge = input('');
  readonly title = input('');
  readonly subtitle = input('');
  readonly crumb = input('');
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly metrics = input<readonly HeroBandMetric[]>([]);
  readonly ariaLabel = input('หัวหน้าและดัชนี');
  readonly motion = input<MotionInput>('slide-in');

  protected readonly refreshSignature = computed(
    () => `${this.title()}:${this.badge()}:${this.metrics().map((metric) => metric.value).join('|')}`,
  );
}
