import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';
import type { ChatImage } from './ai-chat-model';

export interface ChatSubmit {
  text: string;
  image: ChatImage | null;
}

const MAX_HEIGHT = 160;

/**
 * The box a person types in. Enter sends, Shift+Enter starts a new line (Enter is ignored while a Thai or Japanese
 * input method is still composing), and the box grows with the text up to a limit. While the assistant is replying the
 * Send button becomes Stop. With `allowImage` a button attaches one picture, shown as a small preview that can be
 * removed. The picture stays in the browser as an object URL; the page decides what to do with it.
 */
@Component({
  selector: 'app-chat-composer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <form class="cc ui-motion" [class.is-focus]="focused()" (submit)="$event.preventDefault(); submit()">
      @if (image(); as picture) {
        <div class="cc-preview ui-pop">
          <img [src]="picture.url" [alt]="picture.alt" />
          <span class="cc-name">{{ picture.name }}</span>
          <button type="button" class="cc-x ui-motion ui-press" [attr.aria-label]="copy().removeImage" [attr.title]="copy().removeImage" (click)="removeImage()">
            <app-list-glyph name="close" />
          </button>
        </div>
      }
      <div class="cc-row">
        @if (allowImage()) {
          <button type="button" class="cc-btn ui-motion ui-press" [attr.aria-label]="copy().attach" [attr.title]="copy().attach" (click)="picker.click()">
            <app-list-glyph name="image" />
          </button>
          <input #picker class="ui-visually-hidden" type="file" accept="image/*" tabindex="-1" aria-hidden="true" (change)="onPick($event)" />
        }
        <label class="ui-visually-hidden" [attr.for]="inputId">{{ copy().label }}</label>
        <textarea
          #box
          class="cc-input"
          rows="1"
          [id]="inputId"
          [value]="text()"
          [placeholder]="placeholder() || copy().placeholder"
          (input)="onInput($event)"
          (keydown)="onKey($event)"
          (focus)="focused.set(true)"
          (blur)="focused.set(false)"
        ></textarea>
        @if (busy()) {
          <button type="button" class="cc-send is-stop ui-motion ui-press" [attr.aria-label]="copy().stop" [attr.title]="copy().stop" (click)="stopped.emit()">
            <app-list-glyph name="stop" [filled]="true" />
          </button>
        } @else {
          <button type="submit" class="cc-send ui-motion ui-press" [disabled]="!canSend()" [attr.aria-label]="copy().send" [attr.title]="copy().send">
            <app-list-glyph name="send" />
          </button>
        }
      </div>
    </form>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cc {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-2) var(--space-2) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-lg);
      background: var(--surface-glass);
    }
    .cc.is-focus { border-color: var(--primary-bright); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-bright) 22%, transparent); }
    .cc-row { display: flex; align-items: flex-end; gap: var(--space-1-5); }
    .cc-input {
      flex: 1;
      min-width: 0;
      max-height: 160px;
      padding: var(--space-2) 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      line-height: 1.5;
      resize: none;
    }
    .cc-input::placeholder { color: var(--muted); }
    .cc-btn, .cc-send, .cc-x {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 2.25rem;
      height: 2.25rem;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-lg);
      cursor: pointer;
    }
    .cc-btn:hover, .cc-x:hover { color: var(--ink); background: color-mix(in srgb, var(--primary-bright) 12%, transparent); }
    .cc-send { background: var(--primary-bright); color: var(--on-primary, var(--ink)); }
    .cc-send:disabled { background: color-mix(in srgb, var(--muted) 30%, transparent); color: var(--muted); cursor: default; }
    .cc-send.is-stop { background: color-mix(in srgb, var(--bad) 80%, transparent); }
    .cc-btn:focus-visible, .cc-send:focus-visible, .cc-x:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .cc-preview { display: flex; align-items: center; gap: var(--space-2); width: fit-content; max-width: 100%; padding: var(--space-1); border: 1px solid var(--line); border-radius: var(--radius-md); }
    .cc-preview img { width: 40px; height: 40px; border-radius: var(--radius-sm); object-fit: cover; }
    .cc-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-sm); }
    .cc-x { width: 1.75rem; height: 1.75rem; font-size: var(--text-md); }
  `,
})
export class ChatComposerComponent {
  readonly placeholder = input('');
  /** The assistant is replying: the Send button becomes Stop. */
  readonly busy = input(false);
  readonly allowImage = input(false);

  readonly submitted = output<ChatSubmit>();
  readonly stopped = output<void>();

  private readonly box = viewChild<ElementRef<HTMLTextAreaElement>>('box');
  private readonly destroyRef = inject(DestroyRef);
  protected readonly inputId = `cc-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly text = signal('');
  protected readonly image = signal<ChatImage | null>(null);
  protected readonly focused = signal(false);

  protected readonly canSend = computed(() => this.text().trim().length > 0 || this.image() !== null);
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        label: t('chatPlaceholderShort'),
        placeholder: t('chatPlaceholder'),
        send: t('chatSend'),
        stop: t('chatStop'),
        attach: t('chatAttachImage'),
        removeImage: t('chatRemoveImage'),
        imageAlt: t('chatImageAlt'),
      }),
  );

  constructor() {
    // An attached picture that was never sent is released with the box.
    this.destroyRef.onDestroy(() => this.release(this.image()));
  }

  focus(): void {
    this.box()?.nativeElement.focus();
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.text.set(el.value);
    this.grow(el);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!this.busy()) this.submit();
  }

  protected submit(): void {
    if (this.busy() || !this.canSend()) return;
    const text = this.text().trim();
    const image = this.image();
    this.submitted.emit({ text: text || (image ? image.name : ''), image });
    this.text.set('');
    this.image.set(null);
    const el = this.box()?.nativeElement;
    if (el) {
      el.value = '';
      this.grow(el);
    }
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    this.release(this.image());
    this.image.set({ name: file.name, url: URL.createObjectURL(file), alt: this.copy().imageAlt.replace('{name}', file.name) });
  }

  protected removeImage(): void {
    this.release(this.image());
    this.image.set(null);
    this.focus();
  }

  private release(image: ChatImage | null): void {
    if (image?.url.startsWith('blob:')) URL.revokeObjectURL(image.url);
  }

  private grow(el: HTMLTextAreaElement): void {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }
}
