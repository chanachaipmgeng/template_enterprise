import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';
import { toneVar } from '../tone';
import { eventDateParts, pad2, type SpotlightItem, type SpotlightKind } from './spotlight-model';

/**
 * The mark on the left of a spotlight row. Steps get a two-digit number badge, events a date block (day over the short
 * month in the language of the page) and notices a round icon (a pin for the pinned ones). The row's own text carries the
 * meaning, so the picture is hidden from screen readers; the date block adds the weekday, day and month as hidden text.
 */
@Component({
  selector: 'app-spotlight-marker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: { '[style.--sm-tone]': 'tone()', '[class.is-active]': 'active()' },
  template: `
    @switch (kind()) {
      @case ('events') {
        <span class="sm-date" aria-hidden="true">
          <span class="sm-date__month">{{ parts().month }}</span>
          <span class="sm-date__day tabular-nums">{{ parts().day }}</span>
        </span>
        <span class="ui-visually-hidden">{{ parts().weekday }} {{ parts().day }} {{ parts().month }}</span>
      }
      @case ('notices') {
        <span class="sm-icon" aria-hidden="true"><app-list-glyph [name]="item().pinned ? 'bookmark' : 'bell'" [filled]="!!item().pinned" /></span>
      }
      @default {
        <span class="sm-num tabular-nums" aria-hidden="true">{{ number() }}</span>
      }
    }
  `,
  styles: `
    :host { --sm-tone: var(--primary-bright); --sm-solid: color-mix(in srgb, var(--sm-tone) 54%, var(--scrim)); display: inline-flex; flex: none; }
    .sm-num, .sm-icon {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--sm-tone) 16%, transparent);
      color: var(--ink);
      font-size: var(--text-sm);
      font-weight: 700;
      transition-property: background-color, color;
      transition-duration: var(--ui-dur);
      transition-timing-function: var(--ui-ease);
    }
    .sm-icon { font-size: var(--text-lg); }
    :host(.is-active) .sm-num, :host(.is-active) .sm-icon { background: var(--sm-solid); color: var(--on-primary); }
    .sm-date {
      display: grid;
      justify-items: center;
      align-content: center;
      width: 44px;
      min-height: 48px;
      padding: var(--space-1) 0;
      border: 1px solid color-mix(in srgb, var(--sm-tone) 40%, var(--border-glass));
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, var(--sm-tone) 12%, transparent);
      line-height: 1.1;
      transition-property: background-color, color, border-color;
      transition-duration: var(--ui-dur);
      transition-timing-function: var(--ui-ease);
    }
    .sm-date__month { font-size: var(--text-xs); font-weight: 700; color: var(--muted); }
    .sm-date__day { font-size: var(--text-lg); font-weight: 700; color: var(--ink); }
    :host(.is-active) .sm-date { border-color: var(--sm-solid); background: var(--sm-solid); }
    :host(.is-active) .sm-date__month, :host(.is-active) .sm-date__day { color: var(--on-primary); }
  `,
})
export class SpotlightMarkerComponent {
  readonly kind = input<SpotlightKind>('steps');
  readonly item = input.required<SpotlightItem>();
  /** Zero-based position in the list. */
  readonly index = input(0);
  readonly active = input(false);

  protected readonly tone = computed(() => toneVar(this.item().tone ?? 'primary'));
  protected readonly number = computed(() => pad2(this.index() + 1));
  protected readonly parts = computed(() => eventDateParts(this.item().date, localeSignal()));
}
