import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import { FilterChipsComponent } from '../../filter-chips/filter-chips';
import { GridBlockComponent } from '../grid-block';
import { GridTicket, LEVEL_TONES, TICKET_STATUS_TONES, countBy } from '../grid-model';
import { GridPersonComponent } from '../grid-person';

const ALL = 'all';

/** Support tickets: status filter chips above the grid, priority and status badges, assignee cell. */
@Component({
  selector: 'app-grid-tickets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GridBlockComponent, GridPersonComponent, FilterChipsComponent, SfGridComponent],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      <app-filter-chips blockToolbar [options]="chips()" [value]="filter()" (valueChange)="filter.set($event)" />
      <app-sf-grid
        [data]="visible()"
        [columns]="columns()"
        [options]="options"
        [cellTemplates]="{ assignee: assigneeCell }"
      />
    </app-grid-block>

    <ng-template #assigneeCell let-row><app-grid-person [name]="row.assignee" [detail]="row.assigneeEmail" /></ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class GridTicketsComponent {
  readonly rows = input.required<GridTicket[]>();
  readonly title = input('');
  readonly subtitle = input('');

  protected readonly filter = signal(ALL);

  protected readonly options = listGridOptions({
    pageSize: 6,
    pageSizes: false,
    search: false,
    resizable: false,
    motion: 'none',
  });

  protected readonly visible = computed(() => {
    const key = this.filter();
    return key === ALL ? this.rows() : this.rows().filter((row) => row.status === key);
  });

  protected readonly chips = computed(() => {
    localeSignal();
    const counts = countBy(this.rows(), (row) => row.status);
    return [
      { id: ALL, label: t('gridAll'), count: this.rows().length },
      ...Object.keys(TICKET_STATUS_TONES).map((status) => ({ id: status, label: status, count: counts[status] ?? 0 })),
    ];
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'code', headerText: t('gridTicketCode'), width: 110, cellType: 'code' },
      { field: 'summary', headerText: t('gridTicketSummary'), width: 260, cellType: 'title-sub', subtitleField: 'category' },
      { field: 'priority', headerText: t('gridTicketPriority'), width: 120, cellType: 'badge', toneMap: LEVEL_TONES },
      { field: 'assignee', headerText: t('gridTicketAssignee'), width: 220 },
      { field: 'due', headerText: t('gridTicketDue'), width: 130, cellType: 'date' },
      { field: 'status', headerText: t('gridTicketStatus'), width: 140, cellType: 'badge', toneMap: TICKET_STATUS_TONES },
    ];
  });
}
