import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterFieldsComponent } from '../filter-fields';
import { FilterFrameComponent } from '../filter-frame';
import { flattenFields, type FilterSection, type FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

/**
 * Sidebar for several kinds of choice at once: a switch, checkboxes, radios and a range slider, split by headings.
 * The footer has clear and apply. Any `FilterSection` list works, so the kinds are up to the caller.
 */
@Component({
  selector: 'app-filter-panel-checks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterFieldsComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [count]="state.count()" [showClose]="showClose()" (closed)="closed.emit()">
      @for (group of groups(); track group.id) {
        <section class="fpc" [attr.aria-labelledby]="'fpc-' + group.id">
          <h3 class="fpc-h" [id]="'fpc-' + group.id">{{ group.label }}</h3>
          <app-filter-fields [fields]="group.fields" [values]="state.values()" (fieldChange)="state.set($event.id, $event.value)" />
        </section>
      }
      <ng-container frameFoot>
        <button type="button" class="e-btn e-outline ui-press" [disabled]="state.count() === 0" (click)="onClear()">{{ copy().clear }}</button>
        <button type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">{{ applyLabel() || copy().apply }}</button>
      </ng-container>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .fpc { display: grid; gap: var(--space-2); padding-block: var(--space-2); }
    .fpc + .fpc { border-top: 1px solid var(--border-glass); }
    .fpc-h { margin: 0; color: var(--ink); font-size: var(--text-sm); font-weight: 700; }
  `,
})
export class FilterPanelChecksComponent {
  readonly groups = input.required<readonly FilterSection[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly applyLabel = input('');
  readonly showClose = input(true);

  readonly applied = output<FilterValues>();
  readonly cleared = output<void>();
  readonly closed = output<void>();

  protected readonly state = filterState(() => flattenFields(this.groups()), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply'), clear: t('filterClear') };
  });

  protected onClear(): void {
    this.state.clear();
    this.cleared.emit();
  }
}
