import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { AggregateRowModel } from '@syncfusion/ej2-angular-grids';
import { localeSignal, t } from '../../../../core/i18n';
import { SF_GRID_AGGREGATE_PROVIDERS, SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import { formatMoney } from '../../chart/chart-model';
import { KpiStatCardComponent } from '../../kpi-stat/kpi-stat';
import { GridBlockComponent } from '../grid-block';
import { GridInvoice, INVOICE_STATUS_TONES, invoiceTotals } from '../grid-model';
import { GridPersonComponent } from '../grid-person';
import { GridRowAction, GridRowActionsComponent } from '../grid-row-actions';

export interface GridInvoiceAction {
  action: 'view' | 'print';
  code: string;
}

/** Invoices: a KPI strip that counts up, money columns, status badges, row actions and a total in the footer. */
@Component({
  selector: 'app-grid-invoices',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SF_GRID_AGGREGATE_PROVIDERS],
  imports: [GridBlockComponent, GridPersonComponent, GridRowActionsComponent, KpiStatCardComponent, SfGridComponent],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      <div blockSummary class="gi-kpis">
        <app-kpi-stat [title]="copy().paid" [value]="money(totals().paid)" accent="success" [delay]="0" />
        <app-kpi-stat [title]="copy().pending" [value]="money(totals().pending)" accent="warning" [delay]="60" />
        <app-kpi-stat [title]="copy().count" [value]="totals().count" [delay]="120" />
      </div>
      <app-sf-grid
        [data]="rows()"
        [columns]="columns()"
        [options]="options"
        [aggregates]="aggregates()"
        [cellTemplates]="{ customer: customerCell, total: totalCell, actions: actionsCell }"
      />
    </app-grid-block>

    <ng-template #customerCell let-row><app-grid-person [name]="row.customer" [detail]="row.email" /></ng-template>
    <ng-template #totalCell let-row><span class="gi-money">{{ money(row.total) }}</span></ng-template>
    <ng-template #actionsCell let-row>
      <app-grid-row-actions [actions]="rowActions()" [subject]="row.code" (action)="act($event, row.code)" />
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gi-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-3); }
    .gi-money { font-variant-numeric: tabular-nums; font-weight: 600; }
  `,
})
export class GridInvoicesComponent {
  readonly rows = input.required<GridInvoice[]>();
  readonly title = input('');
  readonly subtitle = input('');
  readonly action = output<GridInvoiceAction>();

  protected readonly totals = computed(() => invoiceTotals(this.rows()));

  protected readonly copy = computed(() => {
    localeSignal();
    return { paid: t('gridPaid'), pending: t('gridPending'), count: t('gridInvoiceCount') };
  });

  protected readonly options = listGridOptions({
    pageSize: 6,
    pageSizes: false,
    search: false,
    aggregates: true,
    resizable: false,
    motion: 'none',
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'code', headerText: t('gridInvCode'), width: 110, cellType: 'code' },
      { field: 'customer', headerText: t('gridInvCustomer'), width: 230 },
      { field: 'date', headerText: t('gridInvDate'), width: 120, cellType: 'date' },
      { field: 'item', headerText: t('gridInvItem'), width: 160 },
      { field: 'quantity', headerText: t('gridInvQty'), width: 90, textAlign: 'Right' },
      { field: 'total', headerText: t('gridInvTotal'), width: 130, textAlign: 'Right', type: 'number' },
      { field: 'status', headerText: t('gridInvStatus'), width: 130, cellType: 'badge', toneMap: INVOICE_STATUS_TONES },
      { field: 'due', headerText: t('gridInvDue'), width: 120, cellType: 'date' },
      { headerText: t('gridInvActions'), templateKey: 'actions', width: 110, allowSorting: false },
    ];
  });

  protected readonly aggregates = computed<AggregateRowModel[]>(() => {
    localeSignal();
    return [{ columns: [{ type: 'Sum', field: 'total', format: 'N0', footerTemplate: `${t('gridTotalAmount')} \${Sum}` }] }];
  });

  protected readonly rowActions = computed<GridRowAction[]>(() => {
    localeSignal();
    return [
      { id: 'view', label: t('gridView'), icon: 'e-icons e-eye' },
      { id: 'print', label: t('gridPrint'), icon: 'e-icons e-print' },
    ];
  });

  protected money(value: number): string {
    return formatMoney(value, '฿', 0);
  }

  protected act(id: string, code: string): void {
    if (id === 'view' || id === 'print') this.action.emit({ action: id, code });
  }
}
