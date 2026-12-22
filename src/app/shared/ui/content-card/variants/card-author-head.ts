import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListActionComponent } from '../../list/list-action';
import { TileGridComponent } from '../../tile/tile-grid';
import { CardAuthorComponent } from '../card-author';
import type { CardItem } from '../card-model';
import { ContentCardComponent } from '../content-card';

/**
 * Cards that open with the author (avatar, name, role), then a title and text. Turn on `editable` to put a round
 * edit button beside the author; it reports the card through `edit`. Cards without an `author` skip the header.
 */
@Component({
  selector: 'app-card-author-head',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, ContentCardComponent, CardAuthorComponent, ListActionComponent],
  template: `
    <app-tile-grid layout="grid" [min]="min()" [label]="label()">
      @for (item of items(); track item.id; let i = $index) {
        <app-content-card [index]="i" [title]="item.title" [text]="item.text" [level]="level()">
          @if (item.author; as author) {
            <div head class="cah-head">
              <app-card-author [name]="author.name" [role]="author.role ?? ''" />
              @if (editable()) {
                <app-list-action icon="edit" [label]="copy().edit + ': ' + item.title" (click)="edit.emit(item)" />
              }
            </div>
          }
        </app-content-card>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cah-head { display: flex; gap: var(--space-2); align-items: center; justify-content: space-between; min-width: 0; }
    .cah-head app-card-author { flex: 1 1 0; }
  `,
})
export class CardAuthorHeadComponent {
  readonly items = input.required<readonly CardItem[]>();
  readonly editable = input(false);
  readonly label = input('');
  readonly min = input('260px');
  readonly level = input(3);
  readonly edit = output<CardItem>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { edit: t('cardEdit') };
  });
}
