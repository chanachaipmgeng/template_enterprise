import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';

let nextSearchId = 1;

/**
 * Search box of an FAQ. It filters as the user types, a clear button appears once there is text, and
 * `resultCount` (when set) is announced to screen readers and shown under the box.
 */
@Component({
  selector: 'app-faq-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div class="fs">
      <label class="fs-box" [for]="inputId">
        <span class="ui-visually-hidden">{{ label() || copy().label }}</span>
        <span class="fs-icon" aria-hidden="true"><app-list-glyph name="search" /></span>
        <input
          class="fs-input"
          type="search"
          autocomplete="off"
          [id]="inputId"
          [placeholder]="placeholder() || copy().placeholder"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          (keydown.escape)="clear()"
        />
        @if (value()) {
          <button type="button" class="fs-clear ui-motion ui-pop" [attr.aria-label]="copy().clear" (click)="clear()">
            <app-list-glyph name="close" />
          </button>
        }
      </label>
      <p class="fs-count" role="status" aria-live="polite">
        @if (resultCount() !== null && value()) {
          {{ countText() }}
        }
      </p>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fs { display: grid; gap: var(--space-1-5); }
    .fs-box {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: 0 var(--space-3);
      min-height: 48px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: var(--surface-glass);
      color: var(--ink);
      transition: border-color var(--ui-dur) var(--ui-ease), box-shadow var(--ui-dur) var(--ui-ease);
    }
    .fs-box:focus-within { border-color: var(--primary-bright); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-bright) 22%, transparent); }
    .fs-icon { display: inline-flex; color: var(--muted); font-size: var(--text-lg); }
    .fs-input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: inherit;
      font: inherit;
    }
    .fs-input::placeholder { color: var(--muted); }
    .fs-input::-webkit-search-cancel-button { display: none; }
    .fs-clear {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border: 0;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
      color: var(--ink);
      cursor: pointer;
    }
    .fs-clear:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .fs-count { margin: 0; min-height: 1.2em; padding-inline: var(--space-3); color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class FaqSearchComponent {
  readonly value = model('');
  readonly placeholder = input('');
  /** Accessible name of the box. Defaults to the shell's "Search questions". */
  readonly label = input('');
  /** How many questions match. `null` hides the line. */
  readonly resultCount = input<number | null>(null);

  protected readonly inputId = `fs-input-${nextSearchId++}`;
  protected readonly copy = computed(
    () => (localeSignal(), { label: t('faqSearchLabel'), placeholder: t('faqSearchPlaceholder'), clear: t('faqClear'), results: t('faqResults') }),
  );
  protected readonly countText = computed(() => this.copy().results.replace('{n}', String(this.resultCount() ?? 0)));

  protected clear(): void {
    this.value.set('');
  }
}
