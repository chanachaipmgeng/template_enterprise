import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { LiquidIndicatorDirective } from '../../motion/liquid-indicator.directive';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfDropdownComponent } from '../../sf/sf-dropdown/sf-dropdown';
import {
  PAGE_SIZE_OPTIONS,
  clampPage,
  jumpTarget,
  pageAfterSizeChange,
  pageCount,
  pageWindow,
  type PageItem,
} from './pagination-model';

export type PaginationShape = 'rounded' | 'square';

/**
 * Advanced pagination: Previous and Next, numbered pages with a sliding selection, an items-per-page
 * dropdown and a "page X of Y (N items)" summary. `rounded` is a filled circle that slides between pages,
 * `square` keeps the same layout with rounded-square buttons.
 *
 * `page` is 1-based. Bind both models: `[(page)]="page" [(pageSize)]="size"`.
 */
@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, SfDropdownComponent, LiquidIndicatorDirective],
  template: `
    <nav class="pg" [class.pg--square]="shape() === 'square'" [attr.aria-label]="copy().label">
      <div class="pg-nav">
        <app-sf-button
          [content]="copy().prev"
          iconCss="e-icons e-chevron-left"
          variant="outline"
          [stateMotion]="true"
          [disabled]="current() <= 1"
          [ariaLabel]="copy().prevPage"
          (clicked)="go(current() - 1)"
        />
        <div class="pg-pages" role="group" appLiquidIndicator=".pg-page.is-active" (keydown)="onPagesKey($event)">
          @for (item of items(); track item) {
            @if (item === 'gapStart' || item === 'gapEnd') {
              <button
                type="button"
                class="pg-page pg-gap ui-motion ui-press"
                [attr.aria-label]="copy().more"
                (click)="jump(item)"
              >
                <span aria-hidden="true">&hellip;</span>
              </button>
            } @else {
              <button
                type="button"
                class="pg-page ui-motion ui-press"
                [class.is-active]="item === current()"
                [class.is-near]="isNear(item)"
                [attr.aria-label]="pageLabel(item)"
                [attr.aria-current]="item === current() ? 'page' : null"
                (click)="go(item)"
              >
                {{ item }}
              </button>
            }
          }
        </div>
        <app-sf-button
          [content]="copy().next"
          iconCss="e-icons e-chevron-right"
          iconPosition="Right"
          variant="outline"
          [stateMotion]="true"
          [disabled]="current() >= pages()"
          [ariaLabel]="copy().nextPage"
          (clicked)="go(current() + 1)"
        />
      </div>

      <div class="pg-size" role="group" [attr.aria-label]="copy().perPage">
        <div class="pg-size__select">
          <app-sf-dropdown
            [data]="sizeData()"
            [value]="'' + pageSize()"
            width="88px"
            (valueChange)="setSize($event)"
          />
        </div>
        <span class="pg-size__label">{{ copy().perPage }}</span>
      </div>

      <span class="pg-summary" aria-live="polite">
        @for (text of [summary()]; track text) {
          <span class="ui-pop">{{ text }}</span>
        }
      </span>
    </nav>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pg {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3) var(--space-4);
    }
    .pg-nav { display: flex; align-items: center; gap: var(--space-2); min-width: 0; }
    .pg-pages { display: flex; align-items: center; gap: var(--space-1); min-width: 0; }

    .pg-page {
      position: relative;
      z-index: 1;
      display: grid;
      place-items: center;
      min-width: 36px;
      height: 36px;
      padding: 0 var(--space-2);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-md);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
    }
    .pg-page:hover:not(.is-active) { background: color-mix(in srgb, var(--primary) 12%, transparent); }
    .pg-page:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .pg-gap { color: var(--muted); }
    /* The selected label turns light only once the sliding disc is on its way, so it never vanishes on a pale surface. */
    .pg-page.is-active {
      color: var(--on-primary);
      cursor: default;
      transition-delay: calc(var(--ui-dur) * 1.2);
    }
    .pg--square .pg-page { border-radius: var(--radius-sm); }

    /* The disc is created by LiquidIndicatorDirective outside Angular's view. */
    .pg-pages ::ng-deep .liquid-indicator {
      border: 0;
      border-radius: var(--radius-pill);
      background: var(--primary);
      box-shadow: var(--shadow-pill);
    }
    .pg--square .pg-pages ::ng-deep .liquid-indicator { border-radius: var(--radius-sm); }

    .pg-size { display: flex; align-items: center; gap: var(--space-2); }
    .pg-size__select { width: 88px; }
    .pg-size__label,
    .pg-summary { color: var(--muted); font-size: var(--text-sm); }
    .pg-summary { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
    .pg-summary > span { display: inline-block; }

    @media (max-width: 640px) {
      .pg { gap: var(--space-3); }
      .pg-nav { width: 100%; justify-content: space-between; }
      .pg-pages { flex: 1 1 auto; justify-content: center; }
      /* Keep the selected page and its neighbours; the rest is reachable with Previous and Next. */
      .pg-page:not(.is-active):not(.is-near) { display: none; }
      .pg-summary { margin-inline-start: 0; width: 100%; }
    }
  `,
})
export class PaginationComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Selected page, 1-based. */
  readonly page = model(1);
  /** Items per page. */
  readonly pageSize = model(20);
  /** Item count across all pages. */
  readonly total = input(0);
  readonly pageSizes = input<readonly number[]>(PAGE_SIZE_OPTIONS);
  readonly shape = input<PaginationShape>('rounded');

  protected readonly pages = computed(() => pageCount(this.total(), this.pageSize()));
  protected readonly current = computed(() => clampPage(this.page(), this.pages()));
  protected readonly items = computed<PageItem[]>(() => pageWindow(this.current(), this.pages()));
  protected readonly sizeData = computed(() => {
    const sizes = new Set([...this.pageSizes(), this.pageSize()]);
    return [...sizes].sort((a, b) => a - b).map((size) => ({ id: String(size), text: String(size) }));
  });

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      label: t('paginationLabel'),
      prev: t('paginationPrev'),
      next: t('paginationNext'),
      prevPage: t('paginationPrevPage'),
      nextPage: t('paginationNextPage'),
      page: t('paginationPage'),
      more: t('paginationMore'),
      perPage: t('paginationItemsPerPage'),
      summary: t('paginationSummary'),
    };
  });

  protected readonly summary = computed(() =>
    this.copy()
      .summary.replace('{page}', String(this.current()))
      .replace('{pages}', String(this.pages()))
      .replace('{total}', String(Math.max(0, this.total()))),
  );

  constructor() {
    // The item count can shrink under the selected page (a filter, a delete); pull the model back in range.
    effect(() => {
      const current = this.current();
      if (this.page() !== current) this.page.set(current);
    });
  }

  protected pageLabel(page: number): string {
    return this.copy().page.replace('{n}', String(page));
  }

  protected isNear(page: number): boolean {
    return Math.abs(page - this.current()) <= 1;
  }

  protected go(page: number): void {
    const next = clampPage(page, this.pages());
    if (next !== this.current()) this.page.set(next);
  }

  protected jump(side: 'gapStart' | 'gapEnd'): void {
    this.go(jumpTarget(this.current(), this.pages(), side));
  }

  protected setSize(value: string): void {
    const size = Number(value);
    if (!Number.isFinite(size) || size < 1 || size === this.pageSize()) return;
    const nextPage = pageAfterSizeChange(this.current(), this.pageSize(), size, this.total());
    this.pageSize.set(size);
    this.page.set(nextPage);
  }

  /** Left and Right move focus along the page buttons, Home and End jump to the ends. */
  protected onPagesKey(event: KeyboardEvent): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = Array.from(this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.pg-page')).filter(
      (button) => button.offsetParent !== null,
    );
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0 || !buttons.length) return;
    event.preventDefault();
    const last = buttons.length - 1;
    const target =
      event.key === 'Home' ? 0 : event.key === 'End' ? last : Math.min(last, Math.max(0, index + (event.key === 'ArrowRight' ? 1 : -1)));
    buttons[target]?.focus();
  }
}
