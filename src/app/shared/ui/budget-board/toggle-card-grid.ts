import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfSkeletonComponent } from '../../sf/sf-skeleton/sf-skeleton';

/**
 * Responsive grid for `app-toggle-card`. It is a labelled group, so a screen reader hears the name once and then each
 * card as a toggle button. Columns are as many as fit `min` (12rem by default), so two cards wide in a narrow column
 * and three in a wide one, with no media query.
 *
 * `loading` swaps the cards for `count` placeholders and says so with a polite status line.
 */
@Component({
  selector: 'app-toggle-card-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSkeletonComponent],
  host: { '[style.--tg-min]': 'min()' },
  template: `
    @if (loading()) {
      <div class="tg" aria-busy="true">
        <span class="ui-visually-hidden" role="status">{{ copy().loading }}</span>
        @for (n of placeholders(); track n) {
          <div class="tg-skel ui-panel" aria-hidden="true">
            <app-sf-skeleton shape="Rectangle" width="44px" height="44px" motion="none" />
            <div class="tg-skel__text">
              <app-sf-skeleton shape="Text" width="60%" height="16px" motion="none" />
              <app-sf-skeleton shape="Text" width="85%" height="12px" motion="none" />
              <app-sf-skeleton shape="Text" width="35%" height="14px" motion="none" />
            </div>
          </div>
        }
      </div>
    } @else {
      <div class="tg" role="group" [attr.aria-label]="label() || null"><ng-content /></div>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .tg {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--tg-min, 12rem)), 1fr));
      gap: var(--space-3);
      min-width: 0;
    }
    .tg-skel { display: grid; align-content: space-between; gap: var(--space-5); min-height: 9.5rem; --panel-pad: var(--space-4); }
    .tg-skel__text { display: grid; gap: var(--space-2); }
  `,
})
export class ToggleCardGridComponent {
  /** Accessible name of the group, for example "หมวดงบประมาณ". */
  readonly label = input('');
  /** Narrowest a card may get before the grid drops a column, as a CSS length. */
  readonly min = input('12rem');
  readonly loading = input(false);
  /** How many placeholders to draw while loading. */
  readonly count = input(4);

  protected readonly placeholders = computed(() => Array.from({ length: Math.max(0, Math.trunc(this.count())) }, (_, i) => i));
  protected readonly copy = computed(() => (localeSignal(), { loading: t('budLoading') }));
}
