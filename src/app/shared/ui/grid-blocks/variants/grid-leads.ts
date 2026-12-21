import { ChangeDetectionStrategy, Component, computed, input, output, signal, viewChild } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SF_GRID_SELECTION_PROVIDERS, SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import { formatMoney } from '../../chart/chart-model';
import { GridBlockComponent } from '../grid-block';
import { GridLead, LEAD_STATUS_TONES, LEVEL_TONES } from '../grid-model';
import { GridPersonComponent } from '../grid-person';
import { GridBarAction, GridSelectionBarComponent } from '../grid-selection-bar';

export interface GridLeadsBulk {
  action: string;
  rows: GridLead[];
}

/** Leads table: row checkboxes, person cell, status and interest badges, and a bar for bulk actions. */
@Component({
  selector: 'app-grid-leads',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SF_GRID_SELECTION_PROVIDERS],
  imports: [GridBlockComponent, GridPersonComponent, GridSelectionBarComponent, SfGridComponent],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      <app-grid-selection-bar
        [count]="selected().length"
        [actions]="bulkActions()"
        (action)="bulk.emit({ action: $event, rows: selected() })"
        (clear)="leadGrid()?.clearSelection()"
      />
      <app-sf-grid
        #grid
        [data]="rows()"
        [columns]="columns()"
        [options]="options"
        [cellTemplates]="{ name: nameCell, revenue: revenueCell }"
        (selectionChange)="selected.set($any($event))"
      />
    </app-grid-block>

    <ng-template #nameCell let-row><app-grid-person [name]="row.name" [detail]="row.email" /></ng-template>
    <ng-template #revenueCell let-row><span class="gl-money">{{ money(row.revenue) }}</span></ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gl-money { font-variant-numeric: tabular-nums; font-weight: 600; }
  `,
})
export class GridLeadsComponent {
  readonly rows = input.required<GridLead[]>();
  readonly title = input('');
  readonly subtitle = input('');
  /** Bulk actions shown while rows are selected. */
  readonly bulkActions = input<readonly GridBarAction[]>([]);
  readonly bulk = output<GridLeadsBulk>();

  protected readonly leadGrid = viewChild<SfGridComponent>('grid');
  protected readonly selected = signal<GridLead[]>([]);

  protected readonly options = listGridOptions({
    pageSize: 6,
    pageSizes: false,
    checkboxSelection: true,
    resizable: false,
    motion: 'none',
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      // `code` is the primary key so selected rows are kept across pages.
      { field: 'code', headerText: '', visible: false, isPrimaryKey: true },
      { field: 'name', headerText: t('gridLeadName'), width: 240 },
      { field: 'status', headerText: t('gridLeadStatus'), width: 130, cellType: 'badge', toneMap: LEAD_STATUS_TONES },
      { field: 'interest', headerText: t('gridLeadInterest'), width: 110, cellType: 'badge', toneMap: LEVEL_TONES },
      { field: 'nextContact', headerText: t('gridLeadNext'), width: 130, cellType: 'date' },
      { field: 'owner', headerText: t('gridLeadOwner'), width: 140 },
      { field: 'revenue', headerText: t('gridLeadRevenue'), width: 130, textAlign: 'Right' },
    ];
  });

  protected money(value: number): string {
    return formatMoney(value, '฿', 0);
  }
}
