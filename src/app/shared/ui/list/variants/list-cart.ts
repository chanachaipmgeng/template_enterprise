import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { formatMoney } from '../../chart/chart-model';
import { ListActionComponent } from '../list-action';
import { ListFrameComponent } from '../list-frame';
import { ListLeadComponent, type ListLeadTone } from '../list-lead';
import { cartTotals, clampQty, lineTotal, setQty, type CartLine } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListCartItem extends CartLine {
  name: string;
  /** Size, colour or any detail line. */
  detail?: string;
  seller?: string;
  tone?: ListLeadTone;
  saved?: boolean;
}

/**
 * Shopping cart: product tile, name, detail and seller, a quantity stepper, the line price (with its discount
 * hint) and save, share and delete buttons. The footer shows the total. Quantity stays between 1 and 99,
 * and edits write back to `items`. Delete asks the page to confirm through `removeRequested`.
 */
@Component({
  selector: 'app-list-cart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListLeadComponent, ListActionComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (item of items(); track item.id; let i = $index) {
        <app-list-row [index]="i" [title]="item.name" [subtitle]="item.detail ?? ''" [description]="item.seller ?? ''" [lines]="1">
          <app-list-lead lead glyph="bag" size="lg" shape="square" [tone]="item.tone ?? 'primary'" />
          <div trail class="lcart-price">
            <strong>{{ money(line(item)) }}</strong>
            @if (item.discount) {
              <span class="lcart-off">
                <s>{{ money(item.price * item.qty) }}</s>
                <span class="ui-tag" style="--tag-tone: var(--good)">{{ copy().off.replace('{n}', '' + item.discount) }}</span>
              </span>
            }
          </div>
          <div class="lcart-controls">
            <div class="lcart-qty" role="group" [attr.aria-label]="copy().qty">
              <app-list-action icon="minus" [label]="copy().remove1" [disabled]="item.qty <= 1" (click)="step(item, -1)" />
              <input
                class="e-input lcart-input"
                type="number"
                inputmode="numeric"
                min="1"
                max="99"
                [value]="item.qty"
                [attr.aria-label]="copy().qty"
                (change)="typed(item, $any($event.target))"
              />
              <app-list-action icon="plus" [label]="copy().add1" [disabled]="item.qty >= 99" (click)="step(item, 1)" />
            </div>
            <app-list-action icon="bookmark" [label]="copy().save" [pressed]="!!item.saved" (click)="toggleSaved(item.id)" />
            <app-list-action icon="share" [label]="copy().share" (click)="shared.emit(item)" />
            <app-list-action icon="trash" tone="danger" [label]="copy().delete" (click)="removeRequested.emit(item)" />
          </div>
        </app-list-row>
      }
      @if (items().length) {
        <div footer class="lcart-total">
          <span>{{ copy().total }} ({{ totals().count }} {{ copy().pieces }})</span>
          <span class="lcart-sum">
            @if (totals().saved > 0) {
              <span class="lcart-saved">{{ copy().saved }} {{ money(totals().saved) }}</span>
            }
            <strong>{{ money(totals().total) }}</strong>
          </span>
        </div>
      }
    </app-list>
  `,
  styles: `
    .lcart-price { display: grid; gap: var(--space-1); justify-items: end; font-variant-numeric: tabular-nums; }
    .lcart-price strong { color: var(--ink); font-size: var(--text-md); }
    .lcart-off { display: inline-flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; justify-content: flex-end; color: var(--muted); font-size: var(--text-xs); }
    .lcart-controls { display: flex; flex-wrap: wrap; gap: var(--space-1); align-items: center; margin-top: var(--space-1); margin-inline-start: calc(var(--space-2) * -1); }
    .lcart-qty { display: inline-flex; align-items: center; margin-inline-end: var(--space-2); }
    .lcart-input { width: 52px; text-align: center; font-variant-numeric: tabular-nums; }
    .lcart-total { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; justify-content: space-between; padding: var(--space-2) var(--space-3); color: var(--muted); font-size: var(--text-sm); }
    .lcart-sum { display: inline-flex; gap: var(--space-3); align-items: baseline; }
    .lcart-sum strong { color: var(--ink); font-size: var(--text-xl); font-variant-numeric: tabular-nums; }
    .lcart-saved { color: var(--good); }
  `,
})
export class ListCartComponent {
  readonly items = model.required<readonly ListCartItem[]>();
  readonly label = input('ตะกร้าสินค้า');
  readonly symbol = input('฿');
  readonly shared = output<ListCartItem>();
  /** The delete button was pressed. Ask with `ConfirmService`, then drop the line from `items`. */
  readonly removeRequested = output<ListCartItem>();

  protected readonly totals = computed(() => cartTotals(this.items()));
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      qty: t('listQty'),
      add1: t('listAddOne'),
      remove1: t('listRemoveOne'),
      save: t('listSave'),
      share: t('listShare'),
      delete: t('listDelete'),
      off: t('listDiscount'),
      total: t('listTotal'),
      saved: t('listSaved'),
      pieces: t('listPieces'),
    };
  });

  protected line(item: ListCartItem): number {
    return lineTotal(item);
  }

  protected money(value: number): string {
    return formatMoney(value, this.symbol());
  }

  protected step(item: ListCartItem, delta: number): void {
    this.items.update((list) => setQty(list, item.id, item.qty + delta));
  }

  protected typed(item: ListCartItem, input: HTMLInputElement): void {
    const next = clampQty(Number(input.value));
    input.value = String(next);
    this.items.update((list) => setQty(list, item.id, next));
  }

  protected toggleSaved(id: string): void {
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, saved: !item.saved } : item)));
  }

}
