import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListLeadComponent } from '../../list/list-lead';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardBenefitsComponent } from '../card-benefits';
import { toneAt, type CardOffer, type CardTone } from '../card-model';
import { ContentCardComponent } from '../content-card';

/**
 * Offer cards: a tinted icon with a name and one-line promise, a "Benefits" heading, a check list that rises in
 * row by row, and a full-width "Get started now" button that reports the offer through `started`.
 */
@Component({
  selector: 'app-card-benefits-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, ListLeadComponent, CardBenefitsComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (offer of offers(); track offer.id; let i = $index) {
        <app-content-card [index]="i" [title]="copy().benefits" [level]="level()">
          <div head class="cbc-head">
            <app-list-lead [glyph]="offer.glyph ?? 'sparkle'" size="lg" shape="square" [tone]="tone(offer, i)" />
            <div class="cbc-copy">
              <strong class="cbc-name">{{ offer.name }}</strong>
              <span class="cbc-tagline">{{ offer.tagline }}</span>
            </div>
          </div>
          <app-card-benefits [items]="offer.benefits" />
          <button foot type="button" class="e-btn e-primary cbc-cta ui-motion ui-press" (click)="started.emit(offer)">
            {{ copy().startNow }}
          </button>
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cbc-head { display: flex; gap: var(--space-3); align-items: center; min-width: 0; }
    .cbc-copy { display: grid; min-width: 0; line-height: var(--leading-snug); }
    .cbc-name { color: var(--ink); font-size: var(--text-md); overflow-wrap: anywhere; }
    .cbc-tagline { color: var(--muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
    .cbc-cta { flex: 1 1 100%; }
  `,
})
export class CardBenefitsCtaComponent {
  readonly offers = input.required<readonly CardOffer[]>();
  readonly label = input('');
  readonly min = input('280px');
  readonly level = input(3);
  readonly started = output<CardOffer>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { benefits: t('cardBenefits'), startNow: t('cardGetStartedNow') };
  });

  protected tone(offer: CardOffer, index: number): CardTone {
    return offer.tone ?? toneAt(index);
  }
}
