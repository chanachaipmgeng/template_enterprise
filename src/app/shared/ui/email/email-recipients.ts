import { ChangeDetectionStrategy, Component, ElementRef, computed, input, model, signal, viewChild } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { isEmail } from '../modal/modal-model';
import { ListGlyphComponent } from '../list/list-glyph';
import { parseRecipients } from './email-model';

/**
 * Recipient box: addresses become chips as they are typed. Enter, comma, semicolon, space or leaving the box turns the text
 * into chips; pasting a list adds them all; Backspace on an empty box removes the last chip. A chip that is not an address
 * stays in the box, marked with the word "not valid" (not only a colour), so the person can fix or remove it.
 */
@Component({
  selector: 'app-email-recipients',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div class="er" [class.is-focus]="focused()" [class.is-invalid]="!!error() || hasBad()">
      <ul class="er-chips">
        @for (address of value(); track address) {
          <li class="er-chip ui-pop" [class.is-bad]="!valid(address)">
            <span class="er-address">{{ address }}</span>
            @if (!valid(address)) {
              <em class="er-flag">{{ copy().invalid }}</em>
            }
            <button type="button" class="er-remove ui-motion" [attr.aria-label]="removeLabel(address)" (click)="remove(address); $event.stopPropagation()">
              <app-list-glyph name="close" />
            </button>
          </li>
        }
        <li class="er-field">
          <input
            #box
            class="er-input"
            type="text"
            inputmode="email"
            autocomplete="off"
            [id]="inputId()"
            [attr.aria-label]="label()"
            [attr.aria-invalid]="error() ? 'true' : null"
            [placeholder]="value().length ? '' : placeholder() || copy().placeholder"
            [value]="draft()"
            (input)="draft.set($any($event.target).value)"
            (keydown)="onKeydown($event)"
            (paste)="onPaste($event)"
            (focus)="focused.set(true)"
            (blur)="focused.set(false); commit()"
          />
        </li>
      </ul>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .er {
      min-height: 44px;
      padding: var(--space-1-5) var(--space-2-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      background: var(--surface-glass);
      cursor: text;
      transition: border-color var(--ui-dur) var(--ui-ease), box-shadow var(--ui-dur) var(--ui-ease);
    }
    .er.is-focus { border-color: var(--primary-bright); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-bright) 22%, transparent); }
    .er.is-invalid { border-color: color-mix(in srgb, var(--bad) 70%, transparent); }
    .er-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1-5); margin: 0; padding: 0; list-style: none; }
    .er-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      max-width: 100%;
      padding: var(--space-0-5) var(--space-1) var(--space-0-5) var(--space-2-5);
      border: 1px solid color-mix(in srgb, var(--primary-bright) 40%, transparent);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
      font-size: var(--text-sm);
    }
    .er-chip.is-bad { border: 1px dashed var(--bad); background: color-mix(in srgb, var(--bad) 12%, transparent); }
    .er-address { min-width: 0; overflow-wrap: anywhere; }
    .er-flag { color: var(--bad); font-size: var(--text-xs); font-style: normal; font-weight: 700; }
    .er-remove {
      display: inline-grid;
      place-items: center;
      width: 22px;
      height: 22px;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .er-remove:hover { background: color-mix(in srgb, var(--ink) 12%, transparent); color: var(--ink); }
    .er-remove:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .er-field { flex: 1; min-width: 9rem; }
    .er-input { width: 100%; min-height: 28px; border: 0; outline: 0; background: transparent; color: var(--ink); font: inherit; }
    .er-input::placeholder { color: var(--muted); }
  `,
})
export class EmailRecipientsComponent {
  /** The addresses, in the order they were added. Wrong ones stay in so they can be fixed. */
  readonly value = model<readonly string[]>([]);
  /** Accessible name of the box. */
  readonly label = input('');
  readonly placeholder = input('');
  readonly inputId = input('');
  /** A message from the form. It outlines the box; the form field shows the words. */
  readonly error = input('');

  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

  protected readonly draft = signal('');
  protected readonly focused = signal(false);
  protected readonly hasBad = computed(() => this.value().some((address) => !isEmail(address)));
  protected readonly copy = computed(
    () => (localeSignal(), { invalid: t('emailInvalidAddress'), remove: t('emailRemoveRecipient'), placeholder: t('emailRecipientsPlaceholder') }),
  );

  protected valid(address: string): boolean {
    return isEmail(address);
  }

  protected removeLabel(address: string): string {
    return this.copy().remove.replace('{name}', address);
  }

  protected focusInput(): void {
    this.box()?.nativeElement.focus();
  }

  /** Turns the typed text into chips. Called on a separator key, on paste and on blur. */
  protected commit(text = this.draft()): void {
    const { valid, invalid } = parseRecipients(text, this.value());
    this.draft.set('');
    const box = this.box()?.nativeElement;
    if (box) box.value = '';
    if (valid.length + invalid.length > 0) this.value.set([...this.value(), ...valid, ...invalid]);
  }

  protected remove(address: string): void {
    this.value.set(this.value().filter((entry) => entry !== address));
    this.focusInput();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (['Enter', ',', ';', ' '].includes(event.key)) {
      if (this.draft().trim()) {
        event.preventDefault();
        this.commit();
      } else if (event.key === 'Enter') {
        // An empty Enter does nothing here, but it must not submit a surrounding form by accident.
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Backspace' && !this.draft() && this.value().length > 0) {
      this.value.set(this.value().slice(0, -1));
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!/[\s,;]/.test(text.trim())) return;
    event.preventDefault();
    this.commit(`${this.draft()} ${text}`);
  }
}
