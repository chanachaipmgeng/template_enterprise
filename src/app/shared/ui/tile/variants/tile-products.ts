import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { formatMoney } from '../../chart/chart-model';
import { ListActionComponent } from '../../list/list-action';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ListLeadComponent, type ListLeadTone } from '../../list/list-lead';
import { clampQty } from '../../list/list-model';
import { CountUpDirective } from '../../../motion/count-up';
import { TileComponent } from '../tile-card';
import { TileSearchComponent, TileSwitchComponent } from '../tile-controls';
import { TileGridComponent } from '../tile-grid';
import { TileMetaComponent, type TileFact } from '../tile-meta';
import { discountPercent, filterProducts, uniqueValues } from '../tile-model';
import { TileSelectComponent, type TileOption } from '../tile-select';
import { TileToolbarComponent } from '../tile-toolbar';

export interface TileProduct {
  id: string;
  name: string;
  /** How many were bought last month, as text, for example `5000+`. */
  sold?: string;
  available: boolean;
  freeDelivery?: boolean;
  price: number;
  /** Price before the discount. */
  listPrice?: number;
  category: string;
  qty: number;
  tone?: ListLeadTone;
  wished?: boolean;
}

export interface TileProductAdd {
  product: TileProduct;
  qty: number;
}

/**
 * Product tiles for a shop: picture tile, name, sales and availability, price with its old price and discount tag,
 * a quantity field, add to cart and a wishlist toggle. The toolbar filters by search, category and "discounted only".
 * Quantity and wishlist write back to `items`; adding to the cart is reported through `added`.
 */
@Component({
  selector: 'app-tile-products',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CountUpDirective,
    TileToolbarComponent,
    TileSearchComponent,
    TileSwitchComponent,
    TileSelectComponent,
    TileGridComponent,
    TileComponent,
    TileMetaComponent,
    ListLeadComponent,
    ListActionComponent,
    ListGlyphComponent,
  ],
  template: `
    <app-tile-toolbar [title]="title()">
      <app-tile-search [value]="query()" (valueChange)="query.set($event)" />
      <app-tile-switch [checked]="discountedOnly()" [label]="copy().discountedOnly" (checkedChange)="discountedOnly.set($event)" />
      <app-tile-select icon="tag" [label]="copy().category" [value]="category()" [options]="categoryOptions()" (valueChange)="category.set($event)" />
    </app-tile-toolbar>

    <app-tile-grid layout="grid" min="300px" [label]="title()" [empty]="!visible().length">
      @for (product of visible(); track product.id; let i = $index) {
        <app-tile animate.leave="ui-leave" [index]="i">
          <app-list-lead lead glyph="bag" size="lg" shape="square" [tone]="product.tone ?? 'primary'" />
          <span head>{{ product.name }}</span>
          <app-tile-meta meta [facts]="facts(product)" />
          <div class="tp-price">
            <strong class="tp-now" [appCountUp]="money(product.price)">{{ money(product.price) }}</strong>
            @if (off(product); as percent) {
              <s class="tp-was">{{ money(product.listPrice ?? 0) }}</s>
              <span class="ui-tag" style="--tag-tone: var(--good)">{{ copy().off.replace('{n}', '' + percent) }}</span>
            }
          </div>

          <label foot class="tp-qty">
            <span class="tp-qty-label">{{ copy().qty }}</span>
            <input
              class="e-input tp-qty-input"
              type="number"
              inputmode="numeric"
              min="1"
              max="99"
              [value]="product.qty"
              (change)="setQty(product.id, $any($event.target))"
            />
          </label>
          <button foot type="button" class="e-btn e-primary e-small tp-add ui-motion ui-press" [disabled]="!product.available" (click)="added.emit({ product, qty: product.qty })">
            <app-list-glyph name="cart" /> {{ copy().add }}
          </button>
          <app-list-action foot class="tp-wish" icon="heart" [label]="copy().wish" [pressed]="!!product.wished" (click)="toggleWish(product.id)" />
        </app-tile>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: grid; gap: var(--space-4); min-width: 0; }
    .tp-price { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: baseline; font-variant-numeric: tabular-nums; }
    .tp-now { color: var(--ink); font-size: var(--text-xl); }
    .tp-was { color: var(--muted); font-size: var(--text-sm); }
    .tp-qty { display: inline-flex; gap: var(--space-2); align-items: center; color: var(--muted); font-size: var(--text-sm); }
    .tp-qty-input { width: 64px; text-align: center; font-variant-numeric: tabular-nums; }
    .tp-add { display: inline-flex; gap: var(--space-1-5); align-items: center; }
    .tp-wish { margin-inline-start: auto; }
  `,
})
export class TileProductsComponent {
  readonly items = model.required<readonly TileProduct[]>();
  readonly title = input('สินค้า');
  readonly symbol = input('$');
  readonly added = output<TileProductAdd>();

  protected readonly query = signal('');
  protected readonly discountedOnly = signal(false);
  protected readonly category = signal('');

  protected readonly visible = computed(() =>
    filterProducts(this.items(), {
      query: this.query(),
      discountedOnly: this.discountedOnly(),
      category: this.category(),
    }),
  );

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      discountedOnly: t('tileDiscountedOnly'),
      category: t('tileCategory'),
      all: t('tileAllCategories'),
      qty: t('listQty'),
      add: t('tileAddToCart'),
      wish: t('tileWishlist'),
      off: t('listDiscount'),
      sold: t('tileBoughtLast'),
      available: t('tileAvailable'),
      out: t('tileOutOfStock'),
      free: t('tileFreeDelivery'),
    };
  });

  protected readonly categoryOptions = computed<TileOption[]>(() => [
    { value: '', label: this.copy().all },
    ...uniqueValues(this.items(), (product) => product.category).map((value) => ({ value, label: value })),
  ]);

  protected money(value: number): string {
    return formatMoney(value, this.symbol());
  }

  protected off(product: TileProduct): number {
    return discountPercent(product.price, product.listPrice);
  }

  protected facts(product: TileProduct): TileFact[] {
    const copy = this.copy();
    const facts: TileFact[] = [];
    if (product.sold) facts.push({ icon: 'user', text: copy.sold.replace('{n}', product.sold) });
    facts.push({ icon: product.available ? 'check' : 'minus', text: product.available ? copy.available : copy.out });
    if (product.freeDelivery) facts.push({ icon: 'bus', text: copy.free });
    return facts;
  }

  protected setQty(id: string, input: HTMLInputElement): void {
    const qty = clampQty(Number(input.value));
    input.value = String(qty);
    this.patch(id, { qty });
  }

  protected toggleWish(id: string): void {
    this.items.update((list) => list.map((product) => (product.id === id ? { ...product, wished: !product.wished } : product)));
  }

  private patch(id: string, change: Partial<TileProduct>): void {
    this.items.update((list) => list.map((product) => (product.id === id ? { ...product, ...change } : product)));
  }
}
