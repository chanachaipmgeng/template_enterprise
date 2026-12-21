import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { CountUpDirective } from '../../../motion/count-up';
import { RatingBarsComponent, type RatingBarRow } from '../rating-bars';
import { averageOf, breakdownOf, formatScore, totalOf } from '../rating-model';
import { RatingStarsComponent } from '../rating-stars';

/**
 * Overall rating card: big score, stars, number of ratings and, optionally, a bar per star level.
 * Give `counts` (five stars first) and the average and total are worked out. Or give `average` and `total`.
 */
@Component({
  selector: 'app-rating-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, RatingBarsComponent, RatingStarsComponent],
  template: `
    <section class="rsum" [attr.aria-label]="heading()">
      @if (heading()) {
        <h3 class="rsum-title">{{ heading() }}</h3>
      }
      <div class="rsum-body" [class.rsum-body--solo]="!showBreakdown()">
        <div class="rsum-score">
          <span class="rsum-number" [appCountUp]="scoreText()" [countUpDuration]="900">{{ scoreText() }}</span>
          <app-rating-stars [value]="score()" [readonly]="true" size="lg" />
          <span class="rsum-note">{{ note() }}</span>
        </div>
        @if (showBreakdown() && rows().length) {
          <app-rating-bars class="rsum-bars" [rows]="rows()" [max]="peak()" layout="inline" />
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rsum {
      padding: var(--space-5) var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .rsum-title { margin: 0 0 var(--space-4); color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .rsum-body { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-6); }
    .rsum-body--solo { grid-template-columns: 1fr; justify-items: center; text-align: center; }
    .rsum-score { display: grid; justify-items: center; gap: var(--space-1-5); }
    .rsum-number {
      color: var(--ink);
      font-size: 48px;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .rsum-note { color: var(--muted); font-size: var(--text-sm); }
    @media (max-width: 520px) {
      .rsum-body { grid-template-columns: 1fr; justify-items: stretch; }
      .rsum-score { justify-items: center; }
    }
  `,
})
export class RatingSummaryComponent {
  readonly title = input('');
  /** Counts per star level, five stars first. */
  readonly counts = input<readonly number[]>([]);
  /** Used when `counts` is empty. */
  readonly average = input(0);
  readonly total = input(0);
  readonly showBreakdown = input(true);
  /** Wording of the note under the stars. */
  readonly unit = input<'ratings' | 'reviews'>('ratings');

  protected readonly score = computed(() => (this.counts().length ? averageOf(this.counts()) : this.average()));
  protected readonly scoreText = computed(() => formatScore(this.score()));
  protected readonly count = computed(() => (this.counts().length ? totalOf(this.counts()) : this.total()));
  protected readonly peak = computed(() => Math.max(1, ...this.counts()));

  protected readonly heading = computed(() => {
    localeSignal();
    return this.title() || t('ratingCustomerReviews');
  });

  protected readonly note = computed(() => {
    localeSignal();
    const key = this.unit() === 'reviews' ? 'ratingBasedOnReviews' : 'ratingBasedOn';
    return t(key).replace('{n}', this.count().toLocaleString());
  });

  protected readonly rows = computed<RatingBarRow[]>(() => {
    localeSignal();
    const label = t('ratingStarLevel');
    return breakdownOf(this.counts()).map((row) => ({
      label: label.replace('{n}', String(row.stars)),
      value: row.count,
      text: row.count.toLocaleString(),
    }));
  });
}
