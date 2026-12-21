import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CountUpDirective } from '../../motion/count-up';
import { StatChangeComponent } from './stat-change';
import {
  STAT_ACCENT_VAR,
  type StatAccent,
  type StatChange,
  type StatChangePlacement,
  type StatIconPosition,
} from './stat-model';

let nextHintId = 0;

/**
 * Glass card for one statistic: a label, the figure, and the change against an earlier period.
 * It covers the twelve layouts of the statistics blocks through a few inputs.
 *
 * - `icon` with `iconPosition` `start` (left of the label) or `end` (right edge) shows a tinted chip.
 * - `changePlacement` puts the change pill after the value, at the top right, or in the line under the value.
 * - `detail` is a quiet line such as "of total: 221,314" or the previous figure.
 * - `hint` adds an info button; its text shows on hover and on keyboard focus.
 *
 * Slots: `[statSpark]` for a trend line under the value and `[statFooter]` for a link or action at the bottom.
 */
@Component({
  selector: 'app-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, StatChangeComponent],
  template: `
    <article class="sc ui-panel ui-motion ui-rise" [style.--stat-accent]="accentVar()" [style.--i]="index()" [attr.aria-label]="label()">
      <header class="sc-head">
        @if (icon() && iconPosition() === 'start') {
          <span class="sc-chip" aria-hidden="true"><span [class]="icon()"></span></span>
        }
        <h3 class="sc-label">
          <span class="sc-label-text">{{ label() }}</span>
          @if (hint()) {
            <span class="sc-hint-wrap">
              <button type="button" class="sc-hint" [attr.aria-describedby]="hintId" [attr.aria-label]="hint()">
                <span class="e-icons e-circle-info" aria-hidden="true"></span>
              </button>
              <span class="sc-tip ui-pop" role="tooltip" [id]="hintId">{{ hint() }}</span>
            </span>
          }
        </h3>
        @if (change() && changePlacement() === 'top') {
          <app-stat-change [change]="change()" [invertTone]="invertTone()" />
        }
        @if (icon() && iconPosition() === 'end') {
          <span class="sc-chip" aria-hidden="true"><span [class]="icon()"></span></span>
        }
      </header>

      <div class="sc-figure">
        <strong class="sc-value" [appCountUp]="value()" [countUpDuration]="900">{{ value() }}</strong>
        @if (unit()) {
          <span class="sc-unit">{{ unit() }}</span>
        }
        @if (change() && changePlacement() === 'value') {
          <app-stat-change [change]="change()" [invertTone]="invertTone()" />
        }
      </div>

      @if (detail() || (change() && changePlacement() === 'caption') || changeLabel()) {
        <p class="sc-caption">
          @if (detail()) {
            <span class="sc-detail">{{ detail() }}</span>
          }
          @if (change() && changePlacement() === 'caption') {
            <app-stat-change [change]="change()" [invertTone]="invertTone()" variant="text" />
          }
          @if (changeLabel()) {
            <span class="sc-detail">{{ changeLabel() }}</span>
          }
        </p>
      }

      <div class="sc-spark"><ng-content select="[statSpark]" /></div>
      <div class="sc-footer"><ng-content select="[statFooter]" /></div>
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .sc {
      --sc-accent: var(--stat-accent, var(--primary-bright));
      display: grid;
      gap: var(--space-2);
      align-content: start;
      height: 100%;
    }
    .sc:hover { box-shadow: var(--shadow-card-hover); border-color: var(--border-glow); }
    .sc-head { display: flex; align-items: center; gap: var(--space-2); min-width: 0; }
    .sc-chip {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, var(--sc-accent) 18%, transparent);
      color: var(--sc-accent);
      font-size: var(--text-lg);
    }
    .sc-chip:last-child { margin-inline-start: auto; }
    .sc-label {
      display: inline-flex;
      flex: 1 1 auto;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
      margin: 0;
      color: var(--muted);
      font-size: var(--text-sm);
      font-weight: 600;
    }
    .sc-head > app-stat-change { margin-inline-start: auto; }
    .sc-hint-wrap { position: relative; display: inline-flex; }
    .sc-hint {
      display: inline-grid;
      place-items: center;
      width: 22px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: help;
    }
    .sc-hint:hover { color: var(--ink); }
    .sc-hint:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .sc-tip {
      position: absolute;
      z-index: 5;
      top: calc(100% + var(--space-1));
      inset-inline-start: 50%;
      display: none;
      width: max-content;
      max-width: 220px;
      padding: var(--space-1) var(--space-2);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-nested);
      background: var(--surface-glass-strong);
      box-shadow: var(--shadow-floating);
      color: var(--ink);
      font-size: var(--text-xs);
      font-weight: 500;
      line-height: var(--leading-snug);
      transform: translateX(-50%);
    }
    .sc-hint-wrap:hover .sc-tip,
    .sc-hint-wrap:focus-within .sc-tip { display: block; }
    .sc-figure { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); min-width: 0; }
    .sc-value {
      color: var(--ink);
      font-size: var(--text-2xl);
      font-weight: 800;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .sc-unit { color: var(--muted); font-size: var(--text-sm); font-weight: 600; }
    .sc-caption {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-1) var(--space-2);
      margin: 0;
    }
    .sc-detail { color: var(--muted); font-size: var(--text-sm); }
    .sc-spark:empty,
    .sc-footer:empty { display: none; }
    .sc-spark { min-width: 0; }
    .sc-footer { padding-top: var(--space-2); border-top: 1px solid var(--border-glass); }
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  /** Headline figure, already formatted, for example "฿825,000" or "92%". It counts up when it first shows. */
  readonly value = input.required<string>();
  /** Small text after the figure, for example "bpm". */
  readonly unit = input('');
  readonly change = input<StatChange | null>(null);
  readonly changePlacement = input<StatChangePlacement>('value');
  /** Text after the change in the caption line, for example "vs last week". */
  readonly changeLabel = input('');
  /** Quiet line before the change, for example the previous figure or a share of the total. */
  readonly detail = input('');
  /** Icon class, for example `e-icons e-chart`. */
  readonly icon = input('');
  readonly iconPosition = input<StatIconPosition>('start');
  readonly accent = input<StatAccent>('primary');
  /** For costs and errors, where going down is the good direction. */
  readonly invertTone = input(false);
  /** Explanation shown from the info button next to the label. */
  readonly hint = input('');
  /** Position in a row, for the staggered entrance. */
  readonly index = input(0);

  protected readonly hintId = `sc-hint-${nextHintId++}`;
  protected readonly accentVar = computed(() => STAT_ACCENT_VAR[this.accent()]);
}
