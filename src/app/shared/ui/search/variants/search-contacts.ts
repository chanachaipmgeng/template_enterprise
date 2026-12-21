import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SearchPopupComponent } from '../search-popup';
import { filterSearch, type SearchItem } from '../search-model';

export interface SearchPerson {
  id: string;
  name: string;
  /** Role or department, shown under the name. */
  role?: string;
}

/** Find a person by name or role. Rows show an initials avatar; an empty field lists the first few people. */
@Component({
  selector: 'app-search-contacts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SearchPopupComponent],
  template: `
    <app-search-popup
      [(value)]="query"
      [options]="results()"
      [placeholder]="placeholder()"
      (picked)="onPicked($event)"
      (searched)="searched.emit($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SearchContactsComponent {
  readonly people = input.required<readonly SearchPerson[]>();
  readonly placeholder = input('');
  /** How many people to list while the field is empty. 0 keeps the list closed until typing. */
  readonly suggestionCount = input(5);
  readonly limit = input(8);

  readonly picked = output<SearchPerson>();
  readonly searched = output<string>();

  protected readonly query = signal('');
  private readonly items = computed<SearchItem[]>(() =>
    this.people().map((person) => ({ id: person.id, label: person.name, subtitle: person.role, personName: person.name })),
  );
  protected readonly results = computed(() => {
    const q = this.query().trim();
    if (!q) return this.items().slice(0, this.suggestionCount());
    return filterSearch(this.items(), q, { limit: this.limit() });
  });

  protected onPicked(item: SearchItem): void {
    const person = this.people().find((entry) => entry.id === item.id);
    if (person) this.picked.emit(person);
  }
}
