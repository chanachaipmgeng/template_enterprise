import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterFieldsComponent, type FilterFieldChange } from '../filter-fields';
import { FilterFrameComponent } from '../filter-frame';
import type { FilterFieldDef, FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

/**
 * Sidebar with tag chips for multi-choice, radios, a switch and a rating slider. It has a subtitle and a main button
 * that carries the result count ("Show 24 jobs"), so the user sees what the filter will give before applying it.
 */
@Component({
  selector: 'app-filter-panel-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterFieldsComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [subtitle]="subtitle()" [showClose]="showClose()" (closed)="closed.emit()">
      <app-filter-fields [fields]="fields()" [values]="state.values()" (fieldChange)="onField($event)" />
      <ng-container frameFoot>
        <button type="button" class="e-btn e-outline ui-press" [disabled]="state.count() === 0" (click)="onClear()">{{ copy().clear }}</button>
        <button type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">
          {{ applyLabel() || copy().apply }}
          @if (resultCount() !== null) {
            <span class="fpch-n">({{ resultCount() }})</span>
          }
        </button>
      </ng-container>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .fpch-n { margin-inline-start: var(--space-1); font-variant-numeric: tabular-nums; }
  `,
})
export class FilterPanelChipsComponent {
  readonly fields = input.required<readonly FilterFieldDef[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly subtitle = input('');
  readonly applyLabel = input('');
  /** Number of results the current choice gives. The parent computes it; the block only shows it. */
  readonly resultCount = input<number | null>(null);
  readonly showClose = input(true);

  readonly applied = output<FilterValues>();
  readonly changed = output<FilterValues>();
  readonly cleared = output<void>();
  readonly closed = output<void>();

  protected readonly state = filterState(() => this.fields(), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply'), clear: t('filterClear') };
  });

  protected onField(change: FilterFieldChange): void {
    this.state.set(change.id, change.value);
    this.changed.emit(this.state.values());
  }

  protected onClear(): void {
    this.state.clear();
    this.cleared.emit();
    this.changed.emit(this.state.values());
  }
}
