import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

export type TileLayout = 'list' | 'grid';

/**
 * Container for tiles. `list` stacks them in one column, `grid` fills the row with tiles at least `min` wide
 * and shrinks to one column on narrow screens. Set `empty` to show the "nothing found" line instead of tiles.
 */
@Component({
  selector: 'app-tile-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-layout]': 'layout()' },
  template: `
    <div class="tg" role="list" [attr.aria-label]="label() || null" [style.--tg-min]="min()"><ng-content /></div>
    @if (empty()) {
      <p class="tg-empty ui-fade" role="status">{{ emptyText() }}</p>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .tg { display: grid; gap: var(--space-3); min-width: 0; }
    :host([data-layout='grid']) .tg { grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--tg-min, 280px)), 1fr)); }
    .tg-empty { margin: 0; padding: var(--space-6) var(--space-3); color: var(--muted); font-size: var(--text-sm); text-align: center; }
  `,
})
export class TileGridComponent {
  readonly layout = input<TileLayout>('list');
  readonly min = input('280px');
  /** Accessible name of the list. */
  readonly label = input('');
  readonly empty = input(false);
  readonly emptyLabel = input('');

  protected readonly emptyText = computed(() => {
    localeSignal();
    return this.emptyLabel() || t('listEmpty');
  });
}
