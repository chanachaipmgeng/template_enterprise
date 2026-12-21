import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { CountUpDirective } from '../../../motion/count-up';
import { RatingBarsComponent, type RatingBarRow } from '../rating-bars';
import { formatScore } from '../rating-model';
import { RatingStarsComponent } from '../rating-stars';

export interface RatingCategory {
  label: string;
  value: number;
}

/** Overall score with stars and review count beside one bar per category (cleanliness, service, value...). */
@Component({
  selector: 'app-rating-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, RatingBarsComponent, RatingStarsComponent],
  template: `
    <section class="rcat" [attr.aria-label]="heading()">
      <div class="rcat-score">
        <span class="rcat-label">{{ heading() }}</span>
        <span class="rcat-number" [appCountUp]="scoreText()" [countUpDuration]="900">{{ scoreText() }}</span>
        <app-rating-stars [value]="score()" [readonly]="true" size="md" />
        @if (reviewCount() > 0) {
          <span class="rcat-note">{{ note() }}</span>
        }
      </div>
      <app-rating-bars class="rcat-bars" [rows]="rows()" [max]="max()" layout="stacked" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rcat {
      display: grid;
      grid-template-columns: minmax(150px, 0.4fr) minmax(0, 1fr);
      align-items: center;
      gap: var(--space-6);
      padding: var(--space-5) var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .rcat-score { display: grid; justify-items: center; gap: var(--space-1-5); text-align: center; }
    .rcat-label { color: var(--muted); font-size: var(--text-sm); font-weight: 600; }
    .rcat-number {
      color: var(--ink);
      font-size: 48px;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .rcat-note { color: var(--muted); font-size: var(--text-sm); }
    @media (max-width: 520px) {
      .rcat { grid-template-columns: 1fr; }
    }
  `,
})
export class RatingCategoriesComponent {
  readonly title = input('');
  readonly score = input(0);
  readonly reviewCount = input(0);
  readonly categories = input<readonly RatingCategory[]>([]);
  readonly max = input(5);

  protected readonly scoreText = computed(() => formatScore(this.score()));

  protected readonly heading = computed(() => {
    localeSignal();
    return this.title() || t('ratingOverall');
  });

  protected readonly note = computed(() => {
    localeSignal();
    return t('ratingBasedOnReviews').replace('{n}', this.reviewCount().toLocaleString());
  });

  protected readonly rows = computed<RatingBarRow[]>(() =>
    this.categories().map((category) => ({
      label: category.label,
      value: category.value,
      text: formatScore(category.value),
    })),
  );
}
