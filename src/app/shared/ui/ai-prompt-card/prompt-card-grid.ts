import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfSkeletonComponent } from '../../sf/sf-skeleton/sf-skeleton';

/**
 * Container for prompt cards. It fills the row with columns at least `min` wide and folds to one column on narrow
 * screens. `loading` swaps the cards for placeholders (with a status line for screen readers) and `empty` shows
 * `emptyLabel` instead, so a block only has to say which state it is in.
 */
@Component({
  selector: 'app-prompt-card-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSkeletonComponent],
  template: `
    @if (loading()) {
      <div class="pg" aria-busy="true">
        <span class="ui-visually-hidden" role="status">{{ loadingText() }}</span>
        @for (n of placeholders(); track n) {
          <div class="pg-skel ui-panel" aria-hidden="true">
            <app-sf-skeleton shape="Text" width="55%" height="16px" motion="none" />
            <app-sf-skeleton shape="Text" width="100%" height="12px" motion="none" />
            <app-sf-skeleton shape="Text" width="80%" height="12px" motion="none" />
          </div>
        }
      </div>
    } @else if (empty()) {
      <p class="pg-empty ui-fade" role="status">{{ emptyLabel() }}</p>
    } @else {
      <div class="pg" [attr.role]="groupRole()" [attr.aria-label]="label() || null"><ng-content /></div>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pg { display: grid; gap: var(--space-3); min-width: 0; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--pg-min, 260px)), 1fr)); }
    .pg-skel { display: grid; gap: var(--space-2); }
    .pg-empty { margin: 0; padding: var(--space-6) var(--space-3); color: var(--muted); font-size: var(--text-sm); text-align: center; }
  `,
  host: { '[style.--pg-min]': 'min()' },
})
export class PromptCardGridComponent {
  /** Narrowest a column may get, for example `260px`. */
  readonly min = input('260px');
  /** Accessible name of the list. */
  readonly label = input('');
  /** `radiogroup` when the cards inside are radio buttons. */
  readonly groupRole = input<'list' | 'radiogroup'>('list');
  readonly loading = input(false);
  readonly empty = input(false);
  readonly emptyLabel = input('');
  /** How many placeholders to draw while loading. */
  readonly skeletons = input(4);

  protected readonly placeholders = computed(() => Array.from({ length: Math.max(1, this.skeletons()) }, (_, i) => i));
  protected readonly loadingText = computed(() => (localeSignal(), t('loading')));
}
