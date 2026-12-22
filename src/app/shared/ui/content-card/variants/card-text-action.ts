import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardLinkComponent } from '../card-link';
import type { CardItem } from '../card-model';
import { ContentCardComponent } from '../content-card';

export type CardTextAction = 'link' | 'button';

/**
 * Text-only cards with one next step. `link` draws a "View more" text button with a sliding arrow, `button` draws a
 * filled "View more" button. Both report the card through `opened`.
 */
@Component({
  selector: 'app-card-text-action',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardLinkComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          @if (action() === 'link') {
            <app-card-link foot [label]="copy().viewMore" (click)="opened.emit(item)" />
          } @else {
            <button foot type="button" class="e-btn e-primary e-small ui-motion ui-press" (click)="opened.emit(item)">{{ copy().viewMore }}</button>
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class CardTextActionComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly action = input<CardTextAction>('link');
  readonly label = input('');
  readonly min = input('260px');
  readonly level = input(3);
  readonly opened = output<CardItem>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { viewMore: t('cardViewMore') };
  });
}
