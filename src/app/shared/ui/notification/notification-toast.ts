import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { NotificationGlyphComponent, TONE_GLYPH } from './notification-glyph';
import type { NotificationGlyphName, NotificationTone } from './notification-model';

/**
 * Inline notification card, shown in the page flow. The global toast of the shell is separate.
 * A tone gives the icon chip and its colour; `art` swaps the chip for a larger picture tile.
 *
 * Slot: `[toastActions]` for buttons under the text. Errors use `role="alert"`, other tones `role="status"`.
 */
@Component({
  selector: 'app-notification-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationGlyphComponent],
  template: `
    <div
      class="nt ui-panel ui-pop"
      [attr.data-tone]="tone()"
      [attr.data-art]="art() ? 'true' : null"
      [attr.data-compact]="compact() ? 'true' : null"
      [attr.role]="tone() === 'error' ? 'alert' : 'status'"
    >
      <span class="nt-lead" aria-hidden="true">
        @if (art(); as name) {
          <span class="nt-art"><app-notification-glyph [name]="name" /></span>
        } @else {
          <span class="nt-chip"><app-notification-glyph [name]="glyph()" /></span>
        }
      </span>
      <div class="nt-body">
        <h3 class="nt-title">{{ title() }}</h3>
        @if (text()) {
          <p class="nt-text">{{ text() }}</p>
        }
        <div class="nt-actions"><ng-content select="[toastActions]" /></div>
      </div>
      @if (closable()) {
        <button type="button" class="nt-close ui-motion ui-press" [attr.aria-label]="copy().close" [attr.title]="copy().close" (click)="closed.emit()">
          <app-notification-glyph name="close" />
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .nt {
      --nt-tone: var(--primary-bright);
      --panel-pad: var(--space-3);
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: var(--space-3);
      align-items: start;
      max-width: 520px;
    }
    .nt[data-tone='success'] { --nt-tone: var(--good); }
    .nt[data-tone='warning'] { --nt-tone: var(--amber); }
    .nt[data-tone='error'] { --nt-tone: var(--bad); }
    .nt-chip {
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--nt-tone) 18%, transparent);
      color: var(--nt-tone);
      font-size: var(--text-lg);
    }
    .nt-art {
      display: inline-grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border-radius: var(--radius-card);
      background: linear-gradient(135deg, color-mix(in srgb, var(--nt-tone) 45%, transparent), color-mix(in srgb, var(--violet) 40%, transparent));
      color: var(--ink);
      font-size: var(--text-2xl);
    }
    .nt-body { display: grid; gap: var(--space-1); min-width: 0; }
    .nt-title { margin: 0; color: var(--ink); font-size: var(--text-md); font-weight: 700; line-height: var(--leading-snug); }
    .nt-text { margin: 0; color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); }
    .nt-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .nt-actions:empty { display: none; }
    .nt-actions { padding-top: var(--space-1); }
    .nt[data-compact] { align-items: center; }
    .nt[data-compact] .nt-body { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); }
    .nt[data-compact] .nt-actions { padding-top: 0; }
    .nt-close {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-md);
      cursor: pointer;
    }
    .nt-close:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
    .nt-close:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
  `,
})
export class NotificationToastComponent {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly tone = input<NotificationTone>('info');
  /** Picture tile instead of the small icon chip, for promotional cards. */
  readonly art = input<NotificationGlyphName | ''>('');
  readonly closable = input(true);
  /** One line: the title and the buttons sit side by side. */
  readonly compact = input(false);
  readonly closed = output<void>();

  protected readonly glyph = computed(() => TONE_GLYPH[this.tone()]);
  protected readonly copy = computed(() => {
    localeSignal();
    return { close: t('notifClose') };
  });
}
