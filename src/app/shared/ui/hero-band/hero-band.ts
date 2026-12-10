import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CountUpDirective } from '../../motion/count-up';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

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
  imports: [CountUpDirective, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="slide-in" [refreshKey]="refreshSignature()">
    <section class="hero-band" [attr.aria-label]="ariaLabel()">
      <div class="hero-band__copy">
        @if (crumb()) {
          <p class="hero-band__crumb">{{ crumb() }}</p>
        }
        <div class="hero-band__title-row">
          <span class="hero-band__dot" aria-hidden="true"></span>
          <h1>{{ title() }}</h1>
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
      gap: 16px;
      align-items: flex-end;
      justify-content: space-between;
      padding: 18px 20px;
      border-radius: var(--radius-panel);
      background: linear-gradient(135deg, #2746b3 0%, #3b60dc 58%, #3154cc 100%);
      color: #fff;
      box-shadow: var(--shadow-card);
    }
    .hero-band__crumb { margin: 0 0 4px; opacity: 0.82; font-size: 12px; }
    .hero-band__title-row { display: flex; align-items: center; gap: 8px; }
    h1 { margin: 0; font-size: 24px; line-height: 1.2; }
    .hero-band__dot { width: 8px; height: 8px; border-radius: 999px; background: #a855f7; box-shadow: 0 0 12px #a855f7; }
    .hero-band__badge { font-size: 12px; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,0.16); }
    .fine { color: rgba(255,255,255,0.82); }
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
  readonly metrics = input<readonly HeroBandMetric[]>([]);
  readonly ariaLabel = input('หัวหน้าและดัชนี');
  readonly motion = input<MotionInput>('slide-in');

  protected readonly refreshSignature = computed(
    () => `${this.title()}:${this.badge()}:${this.metrics().map((metric) => metric.value).join('|')}`,
  );
}
