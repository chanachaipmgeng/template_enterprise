import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type IDataOptions } from '@syncfusion/ej2-angular-pivotview';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import {
  SF_PIVOT_CALCULATED_FIELD_PROVIDERS,
  SF_PIVOT_CHART_PROVIDERS,
  SF_PIVOT_CONDITIONAL_FORMATTING_PROVIDERS,
  SF_PIVOT_DRILL_THROUGH_PROVIDERS,
  SF_PIVOT_EXCEL_EXPORT_PROVIDERS,
  SF_PIVOT_FIELD_LIST_PROVIDERS,
  SF_PIVOT_GROUPING_BAR_PROVIDERS,
  SF_PIVOT_PDF_EXPORT_PROVIDERS,
  SF_PIVOT_TOOLBAR_PROVIDERS,
  SF_PIVOT_VIRTUAL_SCROLL_PROVIDERS,
  SfPivotTableComponent,
  SfPivotTableOptions,
} from './sf-pivot-table';

const REGIONS = ['เหนือ', 'กลาง', 'อีสาน', 'ใต้'] as const;
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;
const PRODUCTS = ['กระดาษ', 'หมึก', 'แฟ้ม'] as const;

const DATA = REGIONS.flatMap((region) =>
  Array.from({ length: 24 }, (_, index) => {
    const ticket = index + 1;
    return {
      ticket: `ใบ-${String(ticket).padStart(2, '0')}`,
      region,
      quarter: QUARTERS[ticket % QUARTERS.length],
      product: PRODUCTS[(ticket + region.length) % PRODUCTS.length],
      amount: 4000 + ((ticket * 137 + region.length * 800) % 12000),
    };
  }),
);

@Component({
  selector: 'app-sf-pivot-table-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfPivotTableComponent],
  providers: [
    ...SF_PIVOT_FIELD_LIST_PROVIDERS,
    ...SF_PIVOT_GROUPING_BAR_PROVIDERS,
    ...SF_PIVOT_CALCULATED_FIELD_PROVIDERS,
    ...SF_PIVOT_CONDITIONAL_FORMATTING_PROVIDERS,
    ...SF_PIVOT_DRILL_THROUGH_PROVIDERS,
    ...SF_PIVOT_VIRTUAL_SCROLL_PROVIDERS,
    ...SF_PIVOT_CHART_PROVIDERS,
    ...SF_PIVOT_EXCEL_EXPORT_PROVIDERS,
    ...SF_PIVOT_PDF_EXPORT_PROVIDERS,
    ...SF_PIVOT_TOOLBAR_PROVIDERS,
  ],
  template: `<app-sf-pivot-table [dataSourceSettings]="settings()" [options]="options()" />`,
})
export class SfPivotTableCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });

  protected readonly options = computed<SfPivotTableOptions>(() => ({
    ...((this.ctx?.options() ?? {}) as SfPivotTableOptions),
    height: 460,
    motion: 'none',
  }));

  protected readonly settings = computed<IDataOptions>(() => {
    const options = this.options();
    const values: NonNullable<IDataOptions['values']> = [{ name: 'amount', caption: 'ยอด' }];
    const formatSettings: NonNullable<IDataOptions['formatSettings']> = [{ name: 'amount', format: 'N0' }];
    const settings: IDataOptions = {
      dataSource: DATA,
      expandAll: true,
      rows: [{ name: 'ticket', caption: 'ใบงาน' }],
      columns: [{ name: 'region', caption: 'ภาค' }],
      values,
      filters: [
        { name: 'product', caption: 'สินค้า' },
        { name: 'quarter', caption: 'ไตรมาส' },
      ],
      formatSettings,
    };
    if (options.allowCalculatedField) {
      settings.calculatedFieldSettings = [{ name: 'amountPlus', formula: '"Sum(amount)"*1.1' }];
      values.push({ name: 'amountPlus', caption: 'ยอด +10%' });
      formatSettings.push({ name: 'amountPlus', format: 'N0' });
    }
    if (options.allowConditionalFormatting) {
      settings.conditionalFormatSettings = [
        {
          measure: 'amount',
          conditions: 'GreaterThan',
          value1: 8000,
          style: { backgroundColor: '#d1fae5', color: '#065f46' },
        },
      ];
    }
    return settings;
  });
}
