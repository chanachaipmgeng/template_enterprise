import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { BreadcrumbComponent, type BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { formatMoney } from '../../chart/chart-model';
import { formatDateOnly } from '../../date-format';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ListMenuComponent, type ListMenuItem } from '../../list/list-menu';
import { CountUpDirective } from '../../../motion/count-up';
import { TileComponent } from '../tile-card';
import { TileSwitchComponent } from '../tile-controls';
import { TileGridComponent } from '../tile-grid';
import { TileMetaComponent, type TileFact } from '../tile-meta';
import { filterTransactions, transactionTone, transactionTotal, type TileRange, type TileTransactionStatus } from '../tile-model';
import { TileSelectComponent, type TileOption } from '../tile-select';
import { TileToolbarComponent } from '../tile-toolbar';

export interface TileTransaction {
  id: string;
  title: string;
  party: string;
  status: TileTransactionStatus;
  amount: number;
  /** Reference such as `TXN000245`. */
  ref: string;
  /** Payment type, for example `Wire Transfer`. */
  type: string;
  category: string;
  /** ISO date of the transaction. */
  at: string;
}

const STATUS_KEY = { completed: 'tileTxCompleted', pending: 'tileTxPending', failed: 'tileTxFailed' } as const;
const RANGE_KEY = { week: 'tileRangeWeek', month: 'tileRangeMonth', all: 'tileRangeAll' } as const;

/**
 * Transaction tiles: description, counterparty, a status badge (text, never colour alone) and the amount, with the
 * reference link, payment type, category and a menu in the footer. The toolbar has a breadcrumb, "pending only"
 * and a date-range select. A total of the shown rows (failed ones excluded) sits under the tiles.
 */
@Component({
  selector: 'app-tile-transactions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CountUpDirective,
    TileToolbarComponent,
    TileSwitchComponent,
    TileSelectComponent,
    TileGridComponent,
    TileComponent,
    TileMetaComponent,
    SfBadgeComponent,
    ListMenuComponent,
    ListGlyphComponent,
    BreadcrumbComponent,
  ],
  template: `
    <app-tile-toolbar [title]="title()">
      @if (crumbs().length) {
        <app-breadcrumb above [items]="crumbs()" />
      }
      <button actions type="button" class="e-btn e-primary tx-add ui-motion ui-press" (click)="add.emit()">
        <app-list-glyph name="plus" /> {{ copy().add }}
      </button>
      <app-tile-switch [checked]="pendingOnly()" [label]="copy().pendingOnly" (checkedChange)="pendingOnly.set($event)" />
      <app-tile-select icon="calendar" [label]="copy().range" [value]="range()" [options]="rangeOptions()" (valueChange)="range.set($any($event))" />
    </app-tile-toolbar>

    <app-tile-grid [label]="title()" [empty]="!visible().length">
      @for (row of visible(); track row.id; let i = $index) {
        <app-tile animate.leave="ui-leave" [index]="i">
          <span head>{{ row.title }}</span>
          <span trail class="tx-trail">
            <app-sf-badge [text]="statusText(row.status)" [tone]="tone(row.status)" />
            <strong class="tx-amount" [appCountUp]="money(row.amount)">{{ money(row.amount) }}</strong>
          </span>
          <app-tile-meta meta [facts]="partyFacts(row)" />

          <span foot class="tx-ref">
            <app-list-glyph name="link" />
            <span class="tx-ref-label">{{ copy().ref }}:</span>
            <button type="button" class="tx-link" (click)="opened.emit(row)">{{ row.ref }}</button>
          </span>
          <app-tile-meta foot [labelled]="true" [facts]="typeFacts(row)" />
          <app-list-menu foot class="tx-menu" [items]="menu()" (picked)="onMenu(row, $event)" />
        </app-tile>
      }
    </app-tile-grid>
    @if (visible().length) {
      <p class="tx-total">
        <span>{{ copy().total }} ({{ visible().length }})</span>
        <strong [appCountUp]="money(total())">{{ money(total()) }}</strong>
      </p>
    }
  `,
  styles: `
    :host { display: grid; gap: var(--space-4); min-width: 0; }
    .tx-add { display: inline-flex; gap: var(--space-2); align-items: center; }
    .tx-trail { display: inline-flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; justify-content: flex-end; }
    .tx-amount { color: var(--ink); font-size: var(--text-lg); font-variant-numeric: tabular-nums; }
    .tx-ref { display: inline-flex; gap: var(--space-1-5); align-items: center; color: var(--muted); font-size: var(--text-sm); }
    .tx-link {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .tx-link:hover { text-decoration: underline; }
    .tx-link:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-sm); }
    .tx-menu { margin-inline-start: auto; }
    .tx-total { display: flex; gap: var(--space-3); align-items: baseline; justify-content: flex-end; margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .tx-total strong { color: var(--ink); font-size: var(--text-xl); font-variant-numeric: tabular-nums; }
  `,
})
export class TileTransactionsComponent {
  readonly items = model.required<readonly TileTransaction[]>();
  readonly title = input('รายการธุรกรรม');
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly symbol = input('$');
  /** The "add transaction" button was pressed. */
  readonly add = output<void>();
  /** The reference link was pressed. */
  readonly opened = output<TileTransaction>();
  /** The menu's delete entry was pressed. Ask with `ConfirmService`, then drop the row from `items`. */
  readonly removeRequested = output<TileTransaction>();

  protected readonly pendingOnly = signal(false);
  protected readonly range = signal<TileRange>('all');

  protected readonly visible = computed(() =>
    filterTransactions(this.items(), { pendingOnly: this.pendingOnly(), range: this.range() }),
  );
  protected readonly total = computed(() => transactionTotal(this.visible()));

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      add: t('tileAddTransaction'),
      pendingOnly: t('tilePendingOnly'),
      range: t('tileRange'),
      ref: t('tileTransactionId'),
      type: t('tilePaymentType'),
      category: t('tileCategory'),
      total: t('listTotal'),
    };
  });

  protected readonly rangeOptions = computed<TileOption[]>(() => {
    localeSignal();
    return (Object.keys(RANGE_KEY) as TileRange[]).map((value) => ({ value, label: t(RANGE_KEY[value]) }));
  });

  protected readonly menu = computed<ListMenuItem[]>(() => {
    localeSignal();
    return [
      { id: 'details', label: t('tileViewDetails'), icon: 'doc' },
      { id: 'remove', label: t('listRemove'), icon: 'trash', danger: true },
    ];
  });

  protected tone(status: TileTransactionStatus) {
    return transactionTone(status);
  }

  protected statusText(status: TileTransactionStatus): string {
    localeSignal();
    return t(STATUS_KEY[status]);
  }

  protected money(value: number): string {
    return formatMoney(value, this.symbol(), 0);
  }

  protected partyFacts(row: TileTransaction): TileFact[] {
    return [
      { icon: 'building', text: row.party },
      { icon: 'calendar', text: formatDateOnly(row.at) },
    ];
  }

  protected typeFacts(row: TileTransaction): TileFact[] {
    const copy = this.copy();
    return [
      { icon: 'wallet', label: copy.type, text: row.type },
      { icon: 'tag', label: copy.category, text: row.category },
    ];
  }

  protected onMenu(row: TileTransaction, action: string): void {
    if (action === 'details') {
      this.opened.emit(row);
      return;
    }
    this.removeRequested.emit(row);
  }
}
