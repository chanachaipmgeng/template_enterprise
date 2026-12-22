import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListActionComponent } from '../../list/list-action';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardMediaComponent } from '../card-media';
import { toneAt, type CardItem, type CardTone } from '../card-model';
import { ContentCardComponent } from '../content-card';

export type CardSimpleAppearance = 'plain' | 'rounded' | 'rounded-action';

/**
 * Cover cards in a grid. `plain` is a full-width cover, title, text and an icon button that opens the item;
 * `rounded` insets the cover with rounded corners and has no button; `rounded-action` adds a "Get started" button.
 * Both buttons report the item through `opened`.
 */
@Component({
  selector: 'app-card-simple',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardMediaComponent, ListActionComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          <app-card-media media [glyph]="item.glyph ?? 'compass'" [tone]="tone(item, i)" [inset]="appearance() !== 'plain'" />
          @if (appearance() === 'plain') {
            <app-list-action foot class="cs-more" icon="arrow" [label]="copy().viewDetails + ': ' + item.title" (click)="opened.emit(item)" />
          } @else if (appearance() === 'rounded-action') {
            <button foot type="button" class="e-btn e-primary e-small ui-motion ui-press" (click)="opened.emit(item)">{{ copy().getStarted }}</button>
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cs-more { margin-inline-start: auto; }
  `,
})
export class CardSimpleComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly appearance = input<CardSimpleAppearance>('plain');
  /** Accessible name of the list of cards. */
  readonly label = input('');
  readonly min = input('260px');
  readonly level = input(3);
  readonly opened = output<CardItem>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { viewDetails: t('cardViewDetails'), getStarted: t('cardGetStarted') };
  });

  protected tone(item: CardItem, index: number): CardTone {
    return item.tone ?? toneAt(index);
  }
}
