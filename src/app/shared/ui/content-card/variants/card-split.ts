import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardAuthorComponent } from '../card-author';
import { CardMediaComponent } from '../card-media';
import { toneAt, type CardItem, type CardTone } from '../card-model';
import { ContentCardComponent, type ContentCardLayout } from '../content-card';

export type CardSplitSide = 'start' | 'end';
export type CardSplitMeta = 'button' | 'author' | 'category';

/**
 * Cards with the picture beside the text. `side` puts the cover at the start or the end; `meta` chooses what goes with
 * the text: a "View details" button (reports the card through `opened`), the author above the title, or a category
 * label above the title. Below about 420px a card folds to a stack with the cover on top.
 */
@Component({
  selector: 'app-card-split',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardMediaComponent, CardAuthorComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()" [layout]="layout()">
          <app-card-media media [fill]="true" [glyph]="item.glyph ?? 'compass'" [tone]="tone(item, i)" />
          @if (meta() === 'author' && item.author; as author) {
            <app-card-author head [name]="author.name" [role]="author.role ?? ''" />
          } @else if (meta() === 'category' && item.category) {
            <span eyebrow class="ui-eyebrow">{{ item.category }}</span>
          } @else if (meta() === 'button') {
            <button foot type="button" class="e-btn e-primary e-small ui-motion ui-press" (click)="opened.emit(item)">{{ copy().viewDetails }}</button>
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class CardSplitComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly side = input<CardSplitSide>('start');
  readonly meta = input<CardSplitMeta>('button');
  readonly label = input('');
  readonly min = input('360px');
  readonly level = input(3);
  readonly opened = output<CardItem>();

  protected readonly layout = computed<ContentCardLayout>(() => (this.side() === 'start' ? 'split-start' : 'split-end'));
  protected readonly copy = computed(() => {
    localeSignal();
    return { viewDetails: t('cardViewDetails') };
  });

  protected tone(item: CardItem, index: number): CardTone {
    return item.tone ?? toneAt(index);
  }
}
