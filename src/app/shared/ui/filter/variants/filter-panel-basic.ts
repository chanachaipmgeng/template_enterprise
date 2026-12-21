import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterFieldsComponent } from '../filter-fields';
import { FilterFrameComponent } from '../filter-frame';
import type { FilterFieldDef, FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

/** Sidebar with a few dropdowns and one apply button. Give `fields` of kind `select`. */
@Component({
  selector: 'app-filter-panel-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterFieldsComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [showClose]="showClose()" (closed)="closed.emit()">
      <app-filter-fields [fields]="fields()" [values]="state.values()" (fieldChange)="state.set($event.id, $event.value)" />
      <button frameFoot type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">
        {{ applyLabel() || copy().apply }}
      </button>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
  `,
})
export class FilterPanelBasicComponent {
  readonly fields = input.required<readonly FilterFieldDef[]>();
  /** Starting values by field id. */
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly applyLabel = input('');
  readonly showClose = input(true);

  readonly applied = output<FilterValues>();
  readonly closed = output<void>();

  protected readonly state = filterState(() => this.fields(), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply') };
  });
}
