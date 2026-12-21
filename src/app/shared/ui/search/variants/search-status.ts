import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SearchPopupComponent } from '../search-popup';
import { filterSearch, type SearchItem } from '../search-model';

/** Plain result list. When nothing matches, a designed "no results" panel replaces the bare message. */
@Component({
  selector: 'app-search-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SearchPopupComponent],
  template: `
    <app-search-popup
      [(value)]="query"
      [options]="results()"
      [emptyTpl]="emptyRef"
      [placeholder]="placeholder()"
      (picked)="picked.emit($event)"
      (submitted)="submitted.emit($event)"
      (searched)="searched.emit($event)"
    />
    <ng-template #emptyRef let-clear="clear" let-typed="query">
      <div class="ui-search-empty">
        <span class="ui-search-empty-badge"><span class="e-icons e-search" aria-hidden="true"></span></span>
        <strong>{{ title() }}</strong>
        <span class="ui-search-sub">{{ hint() }}</span>
        <button
          type="button"
          class="ui-search-link"
          [attr.aria-label]="actionLabel() + ': ' + typed"
          (mousedown)="$event.preventDefault()"
          (click)="clear()"
        >
          {{ actionLabel() }}
        </button>
      </div>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SearchStatusComponent {
  readonly items = input.required<readonly SearchItem[]>();
  readonly placeholder = input('');
  readonly limit = input(10);
  /** Overrides for the "no results" copy; defaults follow the active language. */
  readonly emptyTitle = input('');
  readonly emptyHint = input('');

  readonly picked = output<SearchItem>();
  readonly submitted = output<string>();
  readonly searched = output<string>();

  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const q = this.query().trim();
    return q ? filterSearch(this.items(), q, { limit: this.limit() }) : [];
  });
  protected readonly title = computed(() => {
    localeSignal();
    return this.emptyTitle() || t('searchNoResultTitle');
  });
  protected readonly hint = computed(() => {
    localeSignal();
    return this.emptyHint() || t('searchNoResultHint');
  });
  protected readonly actionLabel = computed(() => {
    localeSignal();
    return t('searchNoResultAction');
  });
}
