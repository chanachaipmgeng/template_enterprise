import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import {
  formatAdd,
  toggleSelected,
  type BudgetCardItem,
  type BudgetLine,
} from './budget-board-model';
import { BreakdownPanelComponent } from './breakdown-panel';
import { ToggleCardComponent, type ToggleCardChange } from './toggle-card';
import { ToggleCardGridComponent } from './toggle-card-grid';

/**
 * The "build your budget" board: a heading, a grid of toggle cards on the left and the dark breakdown panel on the right.
 * Pressing a card updates the total, the counter, the bar and the list at once, because they all read the same `selected`.
 *
 * - `[(selected)]` is the set of chosen ids; the page can keep it in a signal or in the URL. `toggled` also reports each press.
 * - `items` are the cards and the lines of the panel; `base` is an always-on line shown first in the panel.
 * - With a container at least 44rem wide the panel sits beside the cards; below that it stacks under them.
 * - `loading` shows placeholders in both halves. Nothing selected shows the panel's hint under a total of 0.
 *
 * Slots: `[boardTools]` (small buttons beside the heading, for example select all) and `[boardAction]` (the main button,
 * usually `app-breakdown-action`) and `[boardNote]` (the footnote), which go to the bottom of the panel.
 */
@Component({
  selector: 'app-budget-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ToggleCardComponent, ToggleCardGridComponent, BreakdownPanelComponent],
  template: `
    <div class="bb">
      <div class="bb-main">
        <header class="bb-head">
          @if (heading()) {
            <div class="bb-titles">
              <div class="bb-heading" role="heading" [attr.aria-level]="level()">{{ heading() }}</div>
              @if (subheading()) {
                <p class="bb-sub">{{ subheading() }}</p>
              }
            </div>
          }
          <div class="bb-tools"><ng-content select="[boardTools]" /></div>
        </header>
        <app-toggle-card-grid [label]="groupLabel() || copy().group" [loading]="loading()" [count]="items().length || 4" [min]="cardMin()">
          @for (item of items(); track item.id; let i = $index) {
            <app-toggle-card
              [itemId]="item.id"
              [label]="item.label"
              [description]="item.description"
              [value]="add(item)"
              [icon]="item.icon"
              [tone]="item.tone"
              [selected]="selected().has(item.id)"
              [compact]="compact()"
              [index]="i"
              (toggled)="press($event)"
            />
          }
        </app-toggle-card-grid>
      </div>
      <app-breakdown-panel
        class="bb-panel"
        [lines]="lines()"
        [selected]="selected()"
        [base]="base()"
        [label]="panelLabel()"
        [unit]="unit()"
        [symbol]="symbol()"
        [emptyText]="emptyText()"
        [loading]="loading()"
      >
        <ng-content select="[boardAction]" ngProjectAs="[panelAction]" />
        <ng-content select="[boardNote]" ngProjectAs="[panelNote]" />
      </app-breakdown-panel>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; container: bb / inline-size; }
    .bb { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; min-width: 0; }
    .bb-main { display: grid; gap: var(--space-4); min-width: 0; }
    .bb-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3); }
    .bb-head:not(:has(.bb-titles)):has(.bb-tools:empty) { display: none; }
    .bb-titles { display: grid; gap: var(--space-1); min-width: 0; }
    .bb-tools { display: inline-flex; flex-wrap: wrap; gap: var(--space-2); }
    .bb-tools:empty { display: none; }
    .bb-heading {
      color: var(--ink);
      font-size: clamp(1.6rem, 1.1rem + 2.4cqi, 2.4rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: var(--leading-tight);
      overflow-wrap: anywhere;
    }
    .bb-sub { margin: 0; color: var(--muted); }
    @container bb (min-width: 44rem) {
      .bb { grid-template-columns: minmax(0, 7fr) minmax(16rem, 5fr); }
      .bb-panel { position: sticky; top: var(--space-4); }
    }
  `,
})
export class BudgetBoardComponent {
  readonly items = input.required<readonly BudgetCardItem[]>();
  /** An always-on line drawn first in the panel. */
  readonly base = input<BudgetLine | null>(null);
  /** Ids of the chosen cards. Two-way: `[(selected)]`. */
  readonly selected = model<ReadonlySet<string>>(new Set());
  readonly heading = input('');
  readonly subheading = input('');
  /** Heading level for assistive technology (the look does not change). */
  readonly level = input(2);
  /** Accessible name of the card group. Defaults to "หมวดงบประมาณ". */
  readonly groupLabel = input('');
  readonly panelLabel = input('');
  readonly unit = input('');
  readonly emptyText = input('');
  readonly symbol = input('฿');
  readonly compact = input(false);
  readonly cardMin = input('12rem');
  readonly loading = input(false);

  /** Every press, with the state it asked for. `selected` has already changed when this fires. */
  readonly toggled = output<ToggleCardChange>();

  protected readonly lines = computed<readonly BudgetLine[]>(() => this.items());
  protected readonly copy = computed(() => (localeSignal(), { group: t('budGroupLabel') }));

  protected add(item: BudgetLine): string {
    return formatAdd(item.amount, this.symbol());
  }

  protected press(change: ToggleCardChange): void {
    this.selected.set(toggleSelected(this.selected(), change.id));
    this.toggled.emit({ id: change.id, selected: this.selected().has(change.id) });
  }
}
