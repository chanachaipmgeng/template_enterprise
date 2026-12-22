import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardAuthorComponent } from '../card-author';
import { CardMediaComponent } from '../card-media';
import { toneAt, type CardItem, type CardTone } from '../card-model';
import { ContentCardComponent } from '../content-card';

export type CardAuthorFootAppearance = 'text' | 'cover';

/**
 * Cards that end with their author. `text` has only a title and text above the author (nothing to look at, so it
 * reads fast); `cover` adds a picture on top and shows the author's date at the end of the row.
 */
@Component({
  selector: 'app-card-author-foot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardMediaComponent, CardAuthorComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          @if (cover()) {
            <app-card-media media [glyph]="item.glyph ?? 'compass'" [tone]="tone(item, i)" />
          }
          @if (item.author; as author) {
            <app-card-author foot class="caf-author" [name]="author.name" [role]="author.role ?? ''" [date]="cover() ? (author.date ?? '') : ''" />
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .caf-author { flex: 1 1 100%; }
  `,
})
export class CardAuthorFootComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly appearance = input<CardAuthorFootAppearance>('text');
  readonly label = input('');
  readonly min = input('280px');
  readonly level = input(3);

  protected readonly cover = computed(() => this.appearance() === 'cover');

  protected tone(item: CardItem, index: number): CardTone {
    return item.tone ?? toneAt(index);
  }
}
