import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterAccordionComponent } from '../filter-accordion';
import { FilterFieldsComponent } from '../filter-fields';
import { FilterFrameComponent } from '../filter-frame';
import { flattenFields, matchOptions, type FilterFieldDef, type FilterSection, type FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

/**
 * Sidebar with a search box above accordion sections of checkboxes. Typing narrows the options in every section and
 * opens the sections that still have a match. Choices stay when the search hides them. Clear all is in the header.
 */
@Component({
  selector: 'app-filter-panel-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterFieldsComponent, FilterAccordionComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [count]="state.count()" [showClose]="showClose()" (closed)="closed.emit()">
      <button frameTools type="button" class="e-btn e-small e-flat ui-press" [disabled]="state.count() === 0 && !query()" (click)="onClear()">
        {{ copy().clearAll }}
      </button>
      <div frameTop class="fps-search">
        <app-filter-fields [fields]="searchField()" [values]="queryValues()" (fieldChange)="query.set(asText($event.value))" />
      </div>
      @if (visible().length > 0) {
        <app-filter-accordion
          [sections]="visible()"
          [values]="state.values()"
          [forceOpen]="openIds()"
          (fieldChange)="state.set($event.id, $event.value)"
        />
      } @else {
        <p class="fps-empty" role="status">{{ copy().none }}</p>
      }
      <button frameFoot type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">{{ applyLabel() || copy().apply }}</button>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .fps-search { padding: 0 var(--space-3) var(--space-1); }
    .fps-empty { margin: var(--space-4) 0; color: var(--muted); font-size: var(--text-sm); text-align: center; }
  `,
})
export class FilterPanelSearchComponent {
  readonly sections = input.required<readonly FilterSection[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly searchLabel = input('');
  readonly searchPlaceholder = input('ค้นหา');
  readonly applyLabel = input('');
  readonly showClose = input(true);

  readonly applied = output<FilterValues>();
  readonly cleared = output<void>();
  readonly closed = output<void>();

  protected readonly query = signal('');
  protected readonly state = filterState(() => flattenFields(this.sections()), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply'), clearAll: t('filterClearAll'), none: t('filterNone'), search: t('filterSearch') };
  });

  protected readonly searchField = computed<FilterFieldDef[]>(() => [
    { id: 'q', kind: 'search', label: this.searchLabel() || this.copy().search, hideLabel: true, placeholder: this.searchPlaceholder() },
  ]);
  protected readonly queryValues = computed<FilterValues>(() => ({ q: this.query() }));

  /** Sections with only the options that match the search. Sections without a match drop out. */
  protected readonly visible = computed<FilterSection[]>(() => {
    const q = this.query();
    if (!q.trim()) return [...this.sections()];
    return this.sections()
      .map((section) => ({
        ...section,
        fields: section.fields
          .map((def) => ({ ...def, options: matchOptions(def.options ?? [], q) }))
          .filter((def) => def.options.length > 0),
      }))
      .filter((section) => section.fields.length > 0);
  });

  protected readonly openIds = computed(() => (this.query().trim() ? this.visible().map((section) => section.id) : []));

  protected asText(value: unknown): string {
    return typeof value === 'string' ? value : '';
  }

  protected onClear(): void {
    this.query.set('');
    this.state.clear();
    this.cleared.emit();
  }
}
