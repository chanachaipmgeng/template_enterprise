import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';

export interface TileOption {
  value: string;
  label: string;
}

/**
 * Compact labelled select for a tile footer or a toolbar. A native `select`, so it is light enough for every
 * tile, works with the keyboard and its popup is never clipped. `label` names it for screen readers.
 */
@Component({
  selector: 'app-tile-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: { '[attr.data-tone]': 'tone()' },
  template: `
    <label class="tsel">
      @if (icon()) {
        <app-list-glyph [name]="icon()!" />
      }
      <span class="ui-visually-hidden">{{ label() }}</span>
      <select class="tsel-input ui-motion" [disabled]="disabled()" (change)="valueChange.emit($any($event.target).value)">
        @for (option of options(); track option.value) {
          <option [value]="option.value" [selected]="option.value === value()">{{ option.label }}</option>
        }
      </select>
    </label>
  `,
  styles: `
    :host { display: inline-flex; min-width: 0; --tsel-tone: var(--ink); }
    :host([data-tone='danger']) { --tsel-tone: var(--bad); }
    :host([data-tone='warning']) { --tsel-tone: var(--amber); }
    :host([data-tone='success']) { --tsel-tone: var(--good); }
    :host([data-tone='info']) { --tsel-tone: var(--primary-bright); }
    .tsel {
      display: inline-flex;
      gap: var(--space-1-5);
      align-items: center;
      min-width: 0;
      padding-inline-start: var(--space-2);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--tsel-tone);
      font-size: var(--text-md);
    }
    .tsel:focus-within { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .tsel-input {
      min-width: 0;
      max-width: 100%;
      padding: var(--space-1-5) var(--space-2) var(--space-1-5) 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      outline: none;
    }
    .tsel-input:disabled { cursor: not-allowed; opacity: 0.6; }
    @media (pointer: coarse) {
      .tsel-input { padding-block: var(--space-2-5, var(--space-2)); }
    }
  `,
})
export class TileSelectComponent {
  readonly label = input.required<string>();
  readonly value = input('');
  readonly options = input.required<readonly TileOption[]>();
  readonly icon = input<ListGlyphName | null>(null);
  /** Colours the text for priority and status. The visible text always says the value too. */
  readonly tone = input<'default' | 'danger' | 'warning' | 'success' | 'info'>('default');
  readonly disabled = input(false);
  readonly valueChange = output<string>();
}
