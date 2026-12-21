import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SearchPopupComponent } from '../search-popup';
import { filterSearch, type SearchItem } from '../search-model';

/**
 * Search with category headings. Typing groups the matches under `SearchItem.group` with the matched
 * text highlighted; an empty field can show `suggestions` (for example "Frequently used").
 */
@Component({
  selector: 'app-search-grouped',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SearchPopupComponent],
  template: `
    <app-search-popup
      [(value)]="query"
      [options]="results()"
      [grouped]="true"
      [placeholder]="placeholder()"
      (picked)="picked.emit($event)"
      (submitted)="submitted.emit($event)"
      (searched)="searched.emit($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SearchGroupedComponent {
  readonly items = input.required<readonly SearchItem[]>();
  /** Shown while the field is empty. */
  readonly suggestions = input<readonly SearchItem[]>([]);
  readonly placeholder = input('');
  readonly limit = input(12);

  readonly picked = output<SearchItem>();
  readonly submitted = output<string>();
  readonly searched = output<string>();

  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const q = this.query().trim();
    return q ? filterSearch(this.items(), q, { limit: this.limit() }) : this.suggestions();
  });
}
