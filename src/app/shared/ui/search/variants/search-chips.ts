import { ChangeDetectionStrategy, Component, computed, input, output, signal, viewChild } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfChip, SfChipsComponent } from '../../../sf/sf-chips/sf-chips';
import { SearchPopupComponent } from '../search-popup';
import { SEARCH_ALL_CHIP, filterSearch, type SearchItem } from '../search-model';

export interface SearchChip {
  /** Matched against `SearchItem.tags`. */
  value: string;
  text: string;
}

/** Search box with filter chips underneath. Picking a chip narrows the results and opens the list. */
@Component({
  selector: 'app-search-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SearchPopupComponent, SfChipsComponent],
  template: `
    <div class="sc">
      <app-search-popup
        [(value)]="query"
        [options]="results()"
        [placeholder]="placeholder()"
        (picked)="picked.emit($event)"
        (submitted)="submitted.emit($event)"
        (searched)="searched.emit($event)"
      />
      <app-sf-chips [chips]="chipList()" [value]="selection()" selection="Single" (valueChange)="onChip($event)" />
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sc { display: grid; gap: var(--space-2); min-width: 0; }
  `,
})
export class SearchChipsComponent {
  private readonly popup = viewChild(SearchPopupComponent);

  readonly items = input.required<readonly SearchItem[]>();
  /** Filter chips; an "All" chip is added in front. */
  readonly chips = input.required<readonly SearchChip[]>();
  readonly placeholder = input('');
  readonly limit = input(10);

  readonly picked = output<SearchItem>();
  readonly submitted = output<string>();
  readonly searched = output<string>();
  readonly chipChange = output<string>();

  protected readonly query = signal('');
  protected readonly chip = signal(SEARCH_ALL_CHIP);
  protected readonly selection = computed(() => [this.chip()]);
  protected readonly chipList = computed<SfChip[]>(() => {
    localeSignal();
    return [{ value: SEARCH_ALL_CHIP, text: t('searchAll') }, ...this.chips().map((chip) => ({ value: chip.value, text: chip.text }))];
  });
  protected readonly results = computed(() => {
    const q = this.query().trim();
    const chip = this.chip();
    if (!q && chip === SEARCH_ALL_CHIP) return [];
    return filterSearch(this.items(), q, { chip, limit: this.limit() });
  });

  protected onChip(values: readonly string[]): void {
    const next = values[0] || SEARCH_ALL_CHIP;
    if (next === this.chip()) return;
    this.chip.set(next);
    this.chipChange.emit(next);
    this.popup()?.openPanel();
  }
}
