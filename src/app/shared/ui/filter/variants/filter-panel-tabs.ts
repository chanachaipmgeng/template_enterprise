import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { NotificationTabsComponent, type NotificationTab } from '../../notification/notification-tabs';
import { FilterAccordionComponent } from '../filter-accordion';
import { FilterFrameComponent } from '../filter-frame';
import { activeCount, flattenFields, type FilterSection, type FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

export interface FilterTabDef {
  id: string;
  label: string;
  sections: readonly FilterSection[];
}

let nextId = 0;

/**
 * Sidebar with tabs (for example Details and Apps). Each tab holds accordion sections of fields.
 * The tab strip is the same one the notification panels use, so arrow keys, Home and End work.
 */
@Component({
  selector: 'app-filter-panel-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, NotificationTabsComponent, FilterAccordionComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [count]="state.count()" [showClose]="showClose()" (closed)="closed.emit()">
      <app-notification-tabs frameTabs [tabs]="tabList()" [value]="activeTab()" (valueChange)="tab.set($event)" [label]="title() || copy().title" [panelId]="panelId" />
      @for (def of tabs(); track def.id) {
        @if (def.id === activeTab()) {
          <div role="tabpanel" [id]="panelId" [attr.aria-labelledby]="'ntab-' + panelId + '-' + def.id">
            <app-filter-accordion [sections]="def.sections" [values]="state.values()" (fieldChange)="state.set($event.id, $event.value)" />
          </div>
        }
      }
      <ng-container frameFoot>
        <button type="button" class="e-btn e-outline ui-press" [disabled]="state.count() === 0" (click)="onClear()">{{ copy().clear }}</button>
        <button type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">{{ applyLabel() || copy().apply }}</button>
      </ng-container>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
  `,
})
export class FilterPanelTabsComponent {
  readonly tabs = input.required<readonly FilterTabDef[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly applyLabel = input('');
  readonly showClose = input(true);

  readonly applied = output<FilterValues>();
  readonly cleared = output<void>();
  readonly closed = output<void>();

  protected readonly panelId = `fpt-${nextId++}`;
  protected readonly tab = signal('');
  protected readonly state = filterState(() => flattenFields(this.tabs().flatMap((def) => def.sections)), () => this.value());

  protected readonly activeTab = computed(() => this.tab() || this.tabs()[0]?.id || '');

  /** Each tab shows how many of its own fields are set. */
  protected readonly tabList = computed<NotificationTab[]>(() => {
    const values = this.state.values();
    return this.tabs().map((def) => ({ id: def.id, label: def.label, count: activeCount(flattenFields(def.sections), values) }));
  });

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply'), clear: t('filterClear') };
  });

  protected onClear(): void {
    this.state.clear();
    this.cleared.emit();
  }
}
