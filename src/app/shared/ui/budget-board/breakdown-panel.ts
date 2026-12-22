import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  untracked,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { CountUpDirective } from '../../motion/count-up';
import { SfSkeletonComponent } from '../../sf/sf-skeleton/sf-skeleton';
import { toneVar, type Tone } from '../tone';
import {
  countText,
  formatBudget,
  segmentsOf,
  totalOf,
  type BudgetLine,
} from './budget-board-model';

/** How long a change in the total has to stay quiet before the screen reader says it. */
const ANNOUNCE_DELAY_MS = 450;

/**
 * Dark summary panel for a set of priced lines: the total as a large figure, a stacked bar with one segment per line
 * sized by its amount, and the lines listed with a colour dot, a share and an amount.
 *
 * - The surface is `--surface-ink`, a deep tint of the brand that stays dark in light and dark mode (text is `--on-ink`).
 * - `lines` is every line; `selected` says which count. A line that is off keeps its row, dimmed with a dash and the words
 *   "ไม่ได้เลือก", and its bar segment shrinks to nothing, so the list always has the whole picture and colour is never the only cue.
 * - `base` is an optional always-on line drawn first (a fixed fee). With nothing selected the total is just the base.
 * - The total counts up (`appCountUp`) and pulses once when it changes. The bar grows and shrinks with `flex-grow`.
 *   Both follow the motion clock `--ui-t`, so reduced motion shows the final values at once.
 * - A visually hidden `aria-live="polite"` line carries the final total and the count. It waits until the total has
 *   been quiet for a moment, so the count-up and quick toggling never chatter. The animated figure is `aria-hidden`.
 * - Nothing selected shows `emptyText` (default "เลือกอย่างน้อยหนึ่งหมวด") under a total of 0. `loading` shows placeholders.
 *
 * Slots: `[panelAction]` for the main button and `[panelNote]` for the small footnote.
 */
@Component({
  selector: 'app-breakdown-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, SfSkeletonComponent],
  template: `
    <section class="bd" [attr.aria-label]="heading()" [attr.aria-busy]="loading() ? 'true' : null">
      <header class="bd-head">
        <span class="bd-label">{{ heading() }}</span>
        @if (!loading()) {
          <span class="bd-pill tabular-nums ui-motion">{{ pill() }}</span>
        }
      </header>

      @if (loading()) {
        <span class="ui-visually-hidden" role="status">{{ copy().loading }}</span>
        <div class="bd-loading" aria-hidden="true">
          <app-sf-skeleton shape="Rectangle" width="55%" height="56px" motion="none" />
          <app-sf-skeleton shape="Rectangle" width="100%" height="20px" motion="none" />
          @for (n of placeholders; track n) {
            <app-sf-skeleton shape="Text" width="100%" height="14px" motion="none" />
          }
        </div>
      } @else {
        <p class="ui-visually-hidden" aria-live="polite" aria-atomic="true">{{ announced() }}</p>

        <div class="bd-total tabular-nums" aria-hidden="true" [attr.data-pulse]="pulse() < 0 ? null : pulse() % 2">
          <span [appCountUp]="totalText()" [countUpDuration]="750">{{ totalText() }}</span>
        </div>

        <div class="bd-bar" aria-hidden="true">
          @for (seg of segments(); track seg.id) {
            <span class="bd-seg" [style.flex-grow]="seg.value" [style.--bd-c]="color(seg.tone)"></span>
          }
        </div>

        @if (empty()) {
          <p class="bd-empty ui-pop">{{ emptyLabel() }}</p>
        }

        <ul class="bd-rows" role="list" [attr.aria-label]="copy().list">
          @for (seg of segments(); track seg.id) {
            <li class="bd-row ui-motion" [class.is-off]="!seg.active" [class.is-base]="seg.base" [style.--bd-c]="color(seg.tone)">
              <span class="bd-dot" aria-hidden="true"></span>
              <span class="bd-name">{{ seg.label }}</span>
              @if (seg.active) {
                <span class="bd-share tabular-nums ui-fade">{{ seg.share }}%</span>
                <span class="bd-amount tabular-nums ui-fade">{{ money(seg.value) }}</span>
              } @else {
                <span class="bd-share"></span>
                <span class="bd-amount ui-fade" aria-hidden="true">—</span>
                <span class="ui-visually-hidden">{{ copy().off }}</span>
              }
            </li>
          }
        </ul>
      }

      <div class="bd-action"><ng-content select="[panelAction]" /></div>
      <div class="bd-note"><ng-content select="[panelNote]" /></div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; container: bd / inline-size; }
    .bd {
      display: grid;
      gap: var(--space-4);
      align-content: start;
      height: 100%;
      min-width: 0;
      padding: var(--space-5);
      border: 1px solid color-mix(in srgb, var(--on-ink) 14%, transparent);
      border-radius: var(--radius-panel);
      background:
        radial-gradient(120% 70% at 100% 0%, color-mix(in srgb, var(--ai-accent) 30%, transparent), transparent 62%),
        var(--surface-ink);
      color: var(--on-ink);
      box-shadow: var(--shadow-card);
    }
    .bd-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }
    .bd-label { color: var(--on-ink-muted); font-size: var(--text-md); font-weight: 600; }
    .bd-pill {
      padding: var(--space-1) var(--space-3);
      border: 1px solid color-mix(in srgb, var(--on-ink) 28%, transparent);
      border-radius: var(--radius-pill);
      font-size: var(--text-sm);
      font-weight: 600;
      white-space: nowrap;
    }

    .bd-total {
      font-size: clamp(2.25rem, 13cqi, 3.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.05;
      overflow-wrap: anywhere;
      transform-origin: left center;
    }
    /* The pulse restarts by alternating between two names; one name could not replay on the next change. */
    .bd-total[data-pulse='0'] { animation: bd-pulse-a calc(var(--ui-dur) * 2.5) var(--ui-ease); }
    .bd-total[data-pulse='1'] { animation: bd-pulse-b calc(var(--ui-dur) * 2.5) var(--ui-ease); }
    @keyframes bd-pulse-a { 40% { transform: scale(1.035); } }
    @keyframes bd-pulse-b { 40% { transform: scale(1.035); } }

    .bd-bar {
      display: flex;
      height: 22px;
      overflow: hidden;
      border-radius: var(--radius-sm);
      background: color-mix(in srgb, var(--on-ink) 12%, transparent);
    }
    .bd-seg {
      flex-basis: 0;
      flex-shrink: 1;
      min-width: 0;
      background: var(--bd-c);
      box-shadow: -2px 0 0 0 var(--surface-ink);
      transition-property: flex-grow;
      transition-duration: var(--ui-dur-spring);
      transition-timing-function: var(--ui-ease);
    }

    .bd-empty { margin: 0; color: var(--on-ink-muted); font-size: var(--text-md); }

    .bd-rows { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }
    .bd-row {
      --bd-c: var(--primary-bright);
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) 3.25rem auto;
      align-items: center;
      gap: var(--space-3);
      min-height: 32px;
    }
    .bd-row.is-base { padding-bottom: var(--space-3); margin-bottom: var(--space-2); border-bottom: 1px solid color-mix(in srgb, var(--on-ink) 16%, transparent); }
    .bd-row.is-off { opacity: 0.5; }
    .bd-dot { width: 10px; height: 10px; border-radius: var(--radius-xs); background: var(--bd-c); }
    .bd-name { min-width: 0; font-size: var(--text-md); overflow-wrap: anywhere; }
    .bd-share { color: var(--on-ink-muted); font-size: var(--text-sm); text-align: end; }
    .bd-amount { font-size: var(--text-md); font-weight: 700; text-align: end; white-space: nowrap; }

    .bd-action:empty,
    .bd-note:empty { display: none; }
    .bd-note { color: var(--on-ink-muted); font-size: var(--text-sm); line-height: var(--leading-snug); }

    .bd-loading { display: grid; gap: var(--space-3); }
  `,
})
export class BreakdownPanelComponent {
  /** Every priced line, in the order of the bar and the list. */
  readonly lines = input.required<readonly BudgetLine[]>();
  /** Ids of the lines that count. */
  readonly selected = input.required<ReadonlySet<string>>();
  /** A line that always counts and is drawn first, for example a fixed fee. */
  readonly base = input<BudgetLine | null>(null);
  /** Caption above the total. Defaults to "ยอดรวมโดยประมาณ". */
  readonly label = input('');
  /** Word after the counter, for example "หมวด". Defaults to "หมวด". */
  readonly unit = input('');
  readonly symbol = input('฿');
  /** Shown under a total of 0 when nothing is selected. Defaults to "เลือกอย่างน้อยหนึ่งหมวด". */
  readonly emptyText = input('');
  readonly loading = input(false);

  protected readonly placeholders = [0, 1, 2, 3];

  protected readonly copy = computed(
    () => (
      localeSignal(),
      {
        total: t('budTotalLabel'),
        unit: t('budUnitItems'),
        empty: t('budEmpty'),
        off: t('budStateOff'),
        list: t('budBreakdownList'),
        loading: t('budLoading'),
      }
    ),
  );

  protected readonly heading = computed(() => this.label() || this.copy().total);
  protected readonly emptyLabel = computed(() => this.emptyText() || this.copy().empty);

  protected readonly segments = computed(() => segmentsOf(this.lines(), this.selected(), this.base()));
  private readonly total = computed(() => totalOf(this.lines(), this.selected(), this.base()?.amount ?? 0));
  protected readonly picked = computed(() => this.lines().filter((line) => this.selected().has(line.id)).length);
  protected readonly empty = computed(() => this.picked() === 0);
  protected readonly totalText = computed(() => formatBudget(this.total(), this.symbol()));
  protected readonly pill = computed(() => `${countText(this.picked(), this.lines().length)} ${this.unit() || this.copy().unit}`);

  /** The sentence a screen reader gets: the final total and the count, and the hint when nothing is chosen. */
  private readonly summary = computed(
    () => `${this.heading()} ${this.totalText()}, ${this.pill()}${this.empty() ? `. ${this.emptyLabel()}` : ''}`,
  );

  protected readonly announced = signal('');
  /** -1 until the total first changes, then 1, 2, 3... Odd and even pick one of two keyframe names. */
  protected readonly pulse = signal(-1);

  private lastTotal: number | null = null;
  private firstSummary = true;

  constructor() {
    effect((onCleanup) => {
      const text = this.summary();
      // The first sentence is set at once so the region is filled before it is watched; later ones wait for quiet.
      if (this.firstSummary) {
        this.firstSummary = false;
        untracked(() => this.announced.set(text));
        return;
      }
      const timer = setTimeout(() => this.announced.set(text), ANNOUNCE_DELAY_MS);
      onCleanup(() => clearTimeout(timer));
    });

    effect(() => {
      const total = this.total();
      untracked(() => {
        if (this.lastTotal !== null && this.lastTotal !== total) this.pulse.update((n) => n + 1);
        this.lastTotal = total;
      });
    });
  }

  protected color(tone: Tone): string {
    return `color-mix(in srgb, ${toneVar(tone)} 58%, var(--on-ink))`;
  }

  protected money(value: number): string {
    return formatBudget(value, this.symbol());
  }
}
