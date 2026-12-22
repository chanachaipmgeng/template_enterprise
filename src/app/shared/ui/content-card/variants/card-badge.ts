import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardMediaComponent } from '../card-media';
import { toneAt, toneVar, type CardItem, type CardTone } from '../card-model';
import { ContentCardComponent } from '../content-card';

/**
 * Cover cards that end with a category tag such as `#Gem Cities`, tinted like the cover. The tag is text, so the
 * category never depends on colour alone. Cards without a `category` show no tag.
 */
@Component({
  selector: 'app-card-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardMediaComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          <app-card-media media [glyph]="item.glyph ?? 'compass'" [tone]="tone(item, i)" />
          @if (item.category) {
            <span foot class="ui-tag ui-motion" [style.--tag-tone]="toneColor(item, i)">#{{ item.category }}</span>
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class CardBadgeComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly label = input('');
  readonly min = input('260px');
  readonly level = input(3);

  protected tone(item: CardItem, index: number): CardTone {
    return item.tone ?? toneAt(index);
  }

  protected toneColor(item: CardItem, index: number): string {
    return toneVar(this.tone(item, index));
  }
}
