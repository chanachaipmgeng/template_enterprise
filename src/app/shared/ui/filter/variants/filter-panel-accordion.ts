import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterAccordionComponent } from '../filter-accordion';
import { FilterFrameComponent } from '../filter-frame';
import { flattenFields, type FilterValues, type FilterSection } from '../filter-model';
import { filterState } from '../filter-state';

/**
 * Sidebar made only of accordion sections, with no footer. Every change is sent at once through `changed`,
 * so it suits live filters and settings lists. Open one section at a time with `multiple` off.
 */
@Component({
  selector: 'app-filter-panel-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterAccordionComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [count]="state.count()" [showClose]="showClose()" (closed)="closed.emit()">
      <app-filter-accordion [sections]="sections()" [values]="state.values()" [multiple]="multiple()" (fieldChange)="onField($event)" />
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
  `,
})
export class FilterPanelAccordionComponent {
  readonly sections = input.required<readonly FilterSection[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly multiple = input(true);
  readonly showClose = input(true);

  readonly changed = output<FilterValues>();
  readonly closed = output<void>();

  protected readonly state = filterState(() => flattenFields(this.sections()), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle') };
  });

  protected onField(change: { id: string; value: FilterValues[string] }): void {
    this.state.set(change.id, change.value);
    this.changed.emit(this.state.values());
  }
}
