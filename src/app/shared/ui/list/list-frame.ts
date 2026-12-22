import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

/**
 * Glass card for a list. Put `app-list-row` elements inside. Content with `header` or `footer` as an attribute
 * (a search box, an add button, a total) sits above or below the list, outside the `list` role.
 * Set `empty` to show the "nothing found" line in place of rows.
 */
@Component({
  selector: 'app-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="lf ui-panel">
      <div class="lf-head"><ng-content select="[header]" /></div>
      <div class="lf-rows" role="list" [attr.aria-label]="label() || null" [style.max-height]="maxHeight() || null" [class.is-scroll]="!!maxHeight()"><ng-content /></div>
      @if (empty()) {
        <p class="lf-empty ui-fade" role="status">{{ emptyText() }}</p>
      }
      <div class="lf-foot"><ng-content select="[footer]" /></div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .lf { --panel-pad: var(--space-2); display: grid; gap: var(--space-1); }
    .lf-head:empty, .lf-foot:empty { display: none; }
    .lf-head { padding: var(--space-1) var(--space-1) var(--space-2); }
    .lf-foot { padding: var(--space-2) var(--space-1) var(--space-1); }
    .lf-rows { display: grid; min-width: 0; }
    .lf-rows.is-scroll { overflow-y: auto; overscroll-behavior: contain; }
    .lf-empty { margin: 0; padding: var(--space-6) var(--space-3); color: var(--muted); font-size: var(--text-sm); text-align: center; }
  `,
})
export class ListFrameComponent {
  /** Accessible name of the list. */
  readonly label = input('');
  readonly empty = input(false);
  /** Text for the empty state. Defaults to "Nothing found". */
  readonly emptyLabel = input('');
  /** CSS length such as 360px. Long lists scroll inside the card. A row menu would be clipped there, so skip it. */
  readonly maxHeight = input('');

  protected readonly emptyText = computed(() => {
    localeSignal();
    return this.emptyLabel() || t('listEmpty');
  });
}
