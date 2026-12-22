import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent, type ListGlyphName } from './list-glyph';

export interface ListMenuItem {
  id: string;
  label: string;
  icon?: ListGlyphName;
  danger?: boolean;
}

/**
 * "More options" button with a small glass menu. Closes on Escape, on an outside click and after a pick.
 * Arrow keys move between the items. Lighter than a Syncfusion menu, so it is fine once per row.
 */
@Component({
  selector: 'app-list-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: {
    '[class.is-open]': 'open()',
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'close(true)',
    '(keydown)': 'onMenuKey($event)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="lm-btn ui-motion ui-press"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="resolvedLabel()"
      [attr.title]="resolvedLabel()"
      (click)="toggle()"
    >
      <app-list-glyph name="more" />
    </button>
    @if (open()) {
      <div class="lm-pop ui-panel ui-pop" role="menu" [attr.aria-label]="resolvedLabel()">
        @for (item of items(); track item.id) {
          <button type="button" role="menuitem" class="lm-item" [class.is-danger]="item.danger" (click)="pick(item)">
            @if (item.icon) {
              <app-list-glyph [name]="item.icon" />
            }
            {{ item.label }}
          </button>
        }
      </div>
    }
  `,
  styles: `
    :host { position: relative; display: inline-flex; flex: none; }
    :host(.is-open) { z-index: 20; }
    .lm-btn {
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-lg);
      cursor: pointer;
    }
    .lm-btn:hover, :host(.is-open) .lm-btn { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
    .lm-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .lm-pop {
      --panel-pad: var(--space-1);
      position: absolute;
      inset-block-start: calc(100% + var(--space-1));
      inset-inline-end: 0;
      display: grid;
      min-width: 180px;
      background: var(--surface-glass-strong);
      box-shadow: var(--shadow-floating);
    }
    .lm-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border: 0;
      border-radius: var(--radius-nested);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      text-align: start;
      white-space: nowrap;
      cursor: pointer;
    }
    .lm-item:hover, .lm-item:focus-visible { background: color-mix(in srgb, var(--ink) 8%, transparent); outline: none; }
    .lm-item.is-danger { color: var(--bad); }
    @media (pointer: coarse) {
      .lm-btn { width: 40px; height: 40px; }
      .lm-item { padding-block: var(--space-3); }
    }
  `,
})
export class ListMenuComponent {
  readonly items = input.required<readonly ListMenuItem[]>();
  /** Accessible name of the button. Defaults to "More options". */
  readonly label = input<string>('');
  readonly picked = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly trigger = viewChildren<ElementRef<HTMLButtonElement>>('trigger');
  protected readonly open = signal(false);
  protected readonly resolvedLabel = computed(() => {
    localeSignal();
    return this.label() || t('listMoreOptions');
  });

  protected toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) afterNextRender(() => this.focusItem(0), { injector: this.injector });
  }

  protected close(restoreFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (restoreFocus) this.trigger()[0]?.nativeElement.focus();
  }

  protected pick(item: ListMenuItem): void {
    this.picked.emit(item.id);
    this.close(true);
  }

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onMenuKey(event: KeyboardEvent): void {
    if (!this.open()) return;
    const buttons = Array.from(this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    if (!buttons.length) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (event.key === 'ArrowDown') next = (at + 1) % buttons.length;
    else if (event.key === 'ArrowUp') next = (at - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key === 'Tab') this.close();
    if (next < 0) return;
    event.preventDefault();
    buttons[next]?.focus();
  }

  private focusItem(index: number): void {
    this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[index]?.focus();
  }
}
