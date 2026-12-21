import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SearchPopupComponent } from '../search-popup';
import { filterSearch, pushHistory, removeHistory, type SearchItem } from '../search-model';

const HISTORY_PREFIX = 'es-search-history-';
const HISTORY_ID = 'h:';

function loadHistory(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === 'string').slice(0, 20) : [];
  } catch {
    return [];
  }
}

function saveHistory(key: string, list: readonly string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Private mode or a full quota: history just stays in memory.
  }
}

/**
 * Focusing an empty field lists recent searches (remove one, or clear all). Choosing a result or pressing
 * Enter records the query. Entries persist in `localStorage` under `es-search-history-<scope>`.
 */
@Component({
  selector: 'app-search-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SearchPopupComponent],
  template: `
    <app-search-popup
      [(value)]="query"
      [options]="options()"
      [headerTpl]="blank() ? headRef : undefined"
      [actionTpl]="blank() ? removeRef : undefined"
      [placeholder]="placeholder()"
      (picked)="onPicked($event)"
      (submitted)="run($event)"
      (removed)="onRemoved($event)"
    />
    <ng-template #headRef>
      <span>{{ recentLabel() }}</span>
      <button type="button" class="ui-search-link" (mousedown)="$event.preventDefault()" (click)="clearAll()">
        {{ clearLabel() }}
      </button>
    </ng-template>
    <ng-template #removeRef let-item>
      <button
        type="button"
        class="ui-search-remove"
        tabindex="-1"
        [attr.aria-label]="removeLabel() + ': ' + item.label"
        [title]="removeLabel()"
        (mousedown)="$event.preventDefault()"
        (click)="remove(item.label)"
      >
        <span class="e-icons e-close" aria-hidden="true"></span>
      </button>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SearchHistoryComponent {
  readonly items = input.required<readonly SearchItem[]>();
  /** Separates histories of different searches on the same origin. */
  readonly scope = input('default');
  readonly placeholder = input('');
  readonly maxHistory = input(6);
  readonly limit = input(10);

  /** A result row was chosen. */
  readonly picked = output<SearchItem>();
  /** A query was run: Enter, or a recent search was chosen. */
  readonly submitted = output<string>();
  readonly historyChange = output<string[]>();

  protected readonly query = signal('');
  private readonly stored = signal<{ key: string; list: string[] } | null>(null);

  protected readonly history = computed(() => {
    const key = HISTORY_PREFIX + this.scope();
    const current = this.stored();
    return current && current.key === key ? current.list : loadHistory(key);
  });
  protected readonly blank = computed(() => this.query().trim() === '');
  protected readonly options = computed<SearchItem[]>(() => {
    const q = this.query().trim();
    if (q) return filterSearch(this.items(), q, { limit: this.limit() });
    return this.history().map((entry) => ({ id: HISTORY_ID + entry, label: entry, iconCss: 'e-icons e-clock' }));
  });

  protected readonly recentLabel = computed(() => this.text('searchRecent'));
  protected readonly clearLabel = computed(() => this.text('searchClearHistory'));
  protected readonly removeLabel = computed(() => this.text('searchRemoveRecent'));

  private text(key: 'searchRecent' | 'searchClearHistory' | 'searchRemoveRecent'): string {
    localeSignal();
    return t(key);
  }

  protected onPicked(item: SearchItem): void {
    if (item.id.startsWith(HISTORY_ID)) {
      this.run(item.label);
      return;
    }
    this.record(item.label);
    this.picked.emit(item);
  }

  protected run(query: string): void {
    this.record(query);
    this.submitted.emit(query);
  }

  protected onRemoved(item: SearchItem): void {
    if (item.id.startsWith(HISTORY_ID)) this.remove(item.label);
  }

  protected remove(label: string): void {
    this.commit(removeHistory(this.history(), label));
  }

  protected clearAll(): void {
    this.commit([]);
  }

  private record(query: string): void {
    this.commit(pushHistory(this.history(), query, this.maxHistory()));
  }

  private commit(list: string[]): void {
    const key = HISTORY_PREFIX + this.scope();
    this.stored.set({ key, list });
    saveHistory(key, list);
    this.historyChange.emit(list);
  }
}
