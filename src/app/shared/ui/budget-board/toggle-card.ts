import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';
import { toneVar, type Tone } from '../tone';

/** What a card reports when it is pressed: its id and the state it asks for. The page decides whether to take it. */
export interface ToggleCardChange {
  id: string;
  selected: boolean;
}

/**
 * A large tinted card that switches one option on or off, for example one cost category of a budget.
 *
 * - Controlled: the page owns `selected` and answers `toggled` (`{ id, selected }`, the state being asked for).
 * - A native `<button type="button">` with `aria-pressed`, so Tab, Space and Enter work and the card is at least 44px tall.
 *   The state is also written as text for screen readers (`เลือกแล้ว` / `ไม่ได้เลือก`), and it never relies on colour:
 *   the check and the plus differ in shape and the chosen card gets a ring.
 * - The pastel tint comes from `tone` with `color-mix` (retinted by theme and shell template) and cross-fades with `ui-motion`.
 *   The icon is an `app-list-glyph`, never an image.
 * - `compact` lays the card out as one row for narrow columns.
 *
 * Motion: the entrance (`ui-rise`, staggered by `index`) runs on the host and the lift (`ui-lift`) on the button, because
 * an entrance that keeps its end value would otherwise pin `transform` and stop the hover lift. The check pops in (`ui-pop`).
 */
@Component({
  selector: 'app-toggle-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: { class: 'ui-rise', '[style.--i]': 'index()' },
  template: `
    <button
      type="button"
      class="tc ui-btn-reset ui-motion ui-lift ui-press ui-focus"
      [class.is-on]="selected()"
      [class.is-compact]="compact()"
      [style.--tc-tone]="color()"
      [attr.aria-pressed]="selected()"
      [disabled]="disabled()"
      (click)="flip()"
    >
      <span class="tc-top">
        <span class="tc-icon ui-motion" aria-hidden="true"><app-list-glyph [name]="icon()" /></span>
        <span class="tc-mark ui-motion" aria-hidden="true">
          @if (selected()) {
            <span class="tc-mark__glyph ui-pop"><app-list-glyph name="check" /></span>
          } @else {
            <span class="tc-mark__glyph"><app-list-glyph name="plus" /></span>
          }
        </span>
      </span>
      <span class="tc-body">
        <span class="tc-title">{{ label() }}</span>
        @if (description()) {
          <span class="tc-desc">{{ description() }}</span>
        }
      </span>
      @if (value()) {
        <span class="tc-value tabular-nums">{{ value() }}</span>
      }
      <span class="ui-visually-hidden">{{ selected() ? copy().on : copy().off }}</span>
    </button>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .tc {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      width: 100%;
      min-width: 0;
      height: 100%;
      min-height: 9.5rem;
      padding: var(--space-4);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--tc-tone) 0%, var(--card));
      color: var(--ink);
      box-shadow: var(--shadow-card);
      text-align: start;
      cursor: pointer;
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
    }
    .tc.is-on { background: color-mix(in srgb, var(--tc-tone) 24%, var(--card)); }

    /* Selected ring. It is its own layer so the hover shadow of ui-lift cannot replace it. */
    .tc::after {
      content: '';
      position: absolute;
      inset: -1px;
      border: 2px solid var(--ink);
      border-radius: inherit;
      opacity: 0;
      transform: scale(1.015);
      pointer-events: none;
      transition-property: opacity, transform;
      transition-duration: var(--ui-dur);
      transition-timing-function: var(--ui-ease);
    }
    .tc.is-on::after { opacity: 1; transform: none; }

    .tc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2); }
    .tc-icon {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, var(--tc-tone) 18%, transparent);
      color: var(--tc-tone);
      font-size: var(--text-xl);
    }
    .tc.is-on .tc-icon { background: color-mix(in srgb, var(--tc-tone) 38%, var(--surface-glass-strong)); color: var(--ink); }
    .tc-mark {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 28px;
      height: 28px;
      border: 1.5px solid color-mix(in srgb, var(--ink) 55%, transparent);
      border-radius: var(--radius-pill);
      color: var(--ink);
      font-size: var(--text-lg);
    }
    .tc.is-on .tc-mark { border-color: var(--ink); background: var(--ink); color: var(--surface); }
    .tc-mark__glyph { display: inline-flex; }

    .tc-body { display: grid; gap: var(--space-0-5); margin-top: auto; min-width: 0; }
    .tc-title { font-size: var(--text-lg); font-weight: 700; line-height: var(--leading-tight); overflow-wrap: anywhere; }
    .tc-desc { color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .tc-value { font-size: var(--text-md); font-weight: 700; }

    .tc:disabled { opacity: 0.55; cursor: not-allowed; }
    .tc:disabled:hover { transform: none; box-shadow: var(--shadow-card); }

    /* One row: icon, words, value, mark. */
    .tc.is-compact {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto auto;
      align-items: center;
      gap: var(--space-3);
      min-height: 4.5rem;
      padding: var(--space-3) var(--space-4);
    }
    .tc.is-compact .tc-top { display: contents; }
    .tc.is-compact .tc-icon { order: 1; width: 40px; height: 40px; }
    .tc.is-compact .tc-body { order: 2; margin-top: 0; }
    .tc.is-compact .tc-value { order: 3; }
    .tc.is-compact .tc-mark { order: 4; }
  `,
})
export class ToggleCardComponent {
  /** Echoed back in `toggled` so one handler can serve a whole grid. */
  readonly itemId = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input('');
  /** The value line at the bottom, already formatted, for example `+฿180,000`. */
  readonly value = input('');
  readonly icon = input<ListGlyphName>('sparkle');
  readonly tone = input<Tone>('primary');
  readonly selected = input(false);
  readonly disabled = input(false);
  readonly compact = input(false);
  /** Position in the grid, for the staggered entrance. */
  readonly index = input(0);

  /** The person pressed the card. It carries the state they ask for; the page owns the answer. */
  readonly toggled = output<ToggleCardChange>();

  protected readonly color = computed(() => toneVar(this.tone()));
  protected readonly copy = computed(() => (localeSignal(), { on: t('budStateOn'), off: t('budStateOff') }));

  protected flip(): void {
    if (this.disabled()) return;
    this.toggled.emit({ id: this.itemId(), selected: !this.selected() });
  }
}
