import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CountUpDirective } from '../../../motion/count-up';
import { ListLeadComponent } from '../../list/list-lead';
import { formatScore } from '../../rating/rating-model';
import { RatingStarsComponent } from '../../rating/rating-stars';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardAvatarsComponent } from '../card-avatars';
import { formatCount, toneAt, type CardRated, type CardTone } from '../card-model';
import { ContentCardComponent } from '../content-card';

/**
 * Cards with community feedback: a tinted icon, title and text, then a stack of reviewer avatars and a read-only
 * star rating with the score and review count. Score and count run up from zero the first time the card shows.
 */
@Component({
  selector: 'app-card-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, ListLeadComponent, CardAvatarsComponent, RatingStarsComponent, CountUpDirective],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          <app-list-lead head [glyph]="item.glyph ?? 'star'" size="lg" shape="square" [tone]="tone(item, i)" />
          <app-card-avatars foot [names]="item.reviewers" [max]="max()" />
          <span foot class="cr-score">
            <app-rating-stars [value]="item.rating" [readonly]="true" size="sm" />
            <strong class="cr-number" [appCountUp]="score(item)" [countUpDuration]="900">{{ score(item) }}</strong>
            <span class="cr-count" [appCountUp]="count(item)" [countUpDuration]="900">{{ count(item) }}</span>
          </span>
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cr-score { display: inline-flex; gap: var(--space-1-5); align-items: center; margin-inline-start: auto; font-variant-numeric: tabular-nums; }
    .cr-number { color: var(--ink); font-size: var(--text-md); }
    .cr-count { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class CardRatingComponent {
  readonly items = input.required<readonly CardRated[]>();
  /** Most reviewer avatars before the "+N" chip. */
  readonly max = input(3);
  readonly label = input('');
  readonly min = input('280px');
  readonly level = input(3);

  protected tone(item: CardRated, index: number): CardTone {
    return item.tone ?? toneAt(index);
  }

  protected score(item: CardRated): string {
    return formatScore(item.rating);
  }

  protected count(item: CardRated): string {
    return `(${formatCount(item.reviewCount)})`;
  }
}
