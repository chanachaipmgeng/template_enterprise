import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { exportCsv, type CsvColumn } from '../../../../core/file-download';
import { CountUpDirective } from '../../../motion/count-up';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfGridComponent, type SfGridColumn } from '../../../sf/sf-grid/sf-grid';
import { ModalActionsComponent } from '../modal-actions';
import { formatBaht, sumAmounts, type ModalTransaction } from '../modal-model';
import { MODAL_TRANSACTIONS } from '../modal-samples';
import { ModalComponent } from '../modal';

const COLUMNS: readonly SfGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 100 },
  { field: 'customer', headerText: 'ลูกค้า', minWidth: 170, cellType: 'title-sub', subtitleField: 'email' },
  { field: 'invoice', headerText: 'ใบแจ้งหนี้', width: 140 },
  { field: 'description', headerText: 'รายการ', minWidth: 150 },
  { field: 'amount', headerText: 'จำนวนเงิน (บาท)', type: 'number', format: 'N2', textAlign: 'Right', width: 140 },
];

/**
 * Transaction details in a wide modal: a data grid, a total that counts up, and a CSV export (UTF-8 BOM) of exactly
 * what the grid shows. The checkbox decides whether the description column goes into the file.
 */
@Component({
  selector: 'app-modal-transactions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, SfGridComponent, SfCheckboxComponent, CountUpDirective],
  template: `
    <app-modal #m [(open)]="open" title="รายละเอียดธุรกรรม" subtitle="ธุรกรรมล่าสุดของลูกค้าที่ชำระแล้ว" size="xl">
      @if (m.mounted()) {
        <div class="tx ui-modal-stack">
          <div class="tx-summary">
            <span class="tx-stat"><span class="ui-eyebrow">จำนวนรายการ</span><strong>{{ rows().length }}</strong></span>
            <span class="tx-stat">
              <span class="ui-eyebrow">ยอดรวม</span>
              <strong [appCountUp]="total()" [countUpDuration]="900">{{ total() }}</strong>
            </span>
          </div>
          <app-sf-grid [data]="data()" [columns]="columns" [options]="gridOptions" />
          <app-sf-checkbox label="รวมคอลัมน์รายการในไฟล์ที่ส่งออก" [checked]="withDescription()" (checkedChange)="withDescription.set($event)" />
        </div>
      }
      @if (m.mounted()) {
        <app-modal-actions footer cancelLabel="ปิด" submitLabel="ส่งออก CSV" (cancelled)="m.close()" (submitted)="exportRows()">
          ไฟล์เป็น UTF-8 เปิดใน Excel ได้ทันที
        </app-modal-actions>
      }
    </app-modal>
  `,
  styles: `
    .tx-summary { display: flex; flex-wrap: wrap; gap: var(--space-6); }
    .tx-stat { display: grid; gap: var(--space-0-5); }
    .tx-stat strong { font-size: var(--text-xl); font-variant-numeric: tabular-nums; }
  `,
})
export class ModalTransactionsComponent {
  readonly open = model(false);
  /** Fired with the file name after the CSV is saved. */
  readonly exported = output<string>();

  protected readonly columns = COLUMNS;
  protected readonly gridOptions = { paging: false, search: false, sorting: true, height: 260, motion: 'none' as const };
  protected readonly rows = signal<readonly ModalTransaction[]>(MODAL_TRANSACTIONS);
  protected readonly data = computed(() => this.rows() as ModalTransaction[]);
  protected readonly total = computed(() => formatBaht(sumAmounts(this.rows())));
  protected readonly withDescription = signal(true);

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.withDescription.set(true));
    });
  }

  protected exportRows(): void {
    const columns: CsvColumn[] = [
      { field: 'id', headerText: 'รหัส' },
      { field: 'customer', headerText: 'ลูกค้า' },
      { field: 'email', headerText: 'อีเมล' },
      { field: 'invoice', headerText: 'ใบแจ้งหนี้' },
      ...(this.withDescription() ? [{ field: 'description', headerText: 'รายการ' }] : []),
      { field: 'amount', headerText: 'จำนวนเงิน' },
    ];
    const name = 'transactions';
    exportCsv(this.rows(), columns, name);
    this.exported.emit(`${name}.csv`);
  }
}
