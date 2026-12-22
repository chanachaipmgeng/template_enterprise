import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { prefersReducedMotion } from '../../motion/count-up';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfDialogComponent } from '../../sf/sf-dialog/sf-dialog';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const WIDTHS: Record<ModalSize, string> = { sm: '440px', md: '580px', lg: '760px', xl: '980px' };
/** How long the exit animation runs before a `resetOnClose` modal drops its content. */
const UNMOUNT_DELAY_MS = 420;

let nextModalId = 1;

/**
 * Frame of every form modal: a Syncfusion dialog (so focus trap, Escape and dropdown popups stack correctly)
 * with our own title row, a scrolling body and a footer slot.
 *
 * Content is created lazily. Wrap the body in `@if (frame.mounted()) { ... }` on a template reference, and it
 * is built on the first open and dropped after the exit animation, so every open starts with a fresh form and
 * replays the entrance. Put `<app-modal-actions footer />` last to get the footer.
 */
@Component({
  selector: 'app-modal',
  exportAs: 'appModal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent, SfButtonComponent],
  template: `
    <app-sf-dialog
      [header]="title()"
      [width]="width()"
      [visible]="open()"
      [closeOnEscape]="closeOnEscape()"
      [showCloseIcon]="false"
      [cssClass]="dialogClass()"
      [options]="dialogOptions()"
      (closed)="onClosed()"
    >
      <div #root class="md" [class.is-bare]="bare()" [class.ui-shake]="shaking()" (animationend)="onAnimationEnd($event)">
        @if (!bare()) {
          <header class="md-head">
            <div class="md-titles">
              <h2 class="md-title" [id]="titleId">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="md-sub">{{ subtitle() }}</p>
              }
            </div>
            <app-sf-button
              variant="flat"
              cssClass="e-round e-small e-icon-btn md-close"
              iconCss="e-icons e-close"
              [ariaLabel]="closeLabel()"
              [title]="closeLabel()"
              [stateMotion]="true"
              (clicked)="close()"
            />
          </header>
        }
        <div class="md-body" [class.is-flush]="flush()">
          <ng-content />
        </div>
        <ng-content select="[footer]" />
      </div>
    </app-sf-dialog>
  `,
  styles: `
    :host { display: contents; }
    .md {
      display: flex;
      flex-direction: column;
      min-height: 0;
      max-height: min(calc(100dvh - 16px), var(--modal-max-h, 780px));
      color: var(--ink);
    }
    .md-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4) var(--space-5) var(--space-3);
      border-bottom: 1px solid var(--line);
    }
    .md-titles { display: grid; gap: var(--space-0-5); min-width: 0; }
    .md-title { margin: 0; font-size: var(--text-lg); font-weight: 700; line-height: var(--leading-tight); }
    .md-sub { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .md-body {
      flex: 1 1 auto;
      min-height: 0;
      padding: var(--space-4) var(--space-5);
      overflow: auto;
      overscroll-behavior: contain;
    }
    .md-body.is-flush { padding: 0; }
    @media (max-width: 640px) {
      .md-head { padding: var(--space-3-5) var(--space-4) var(--space-3); }
      .md-body { padding: var(--space-3-5) var(--space-4); }
      .md { max-height: 92dvh; }
    }
  `,
})
export class ModalComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly root = viewChild<ElementRef<HTMLElement>>('root');
  private unmountTimer: ReturnType<typeof setTimeout> | undefined;
  private shakeTimer: ReturnType<typeof setTimeout> | undefined;
  private focusTimer: ReturnType<typeof setTimeout> | undefined;

  readonly open = model(false);
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly size = input<ModalSize>('md');
  /** No title row: the modal draws its own header (the sidebar layout). The title still names the dialog for screen readers. */
  readonly bare = input(false);
  /** Body without padding, for a grid or a sidebar that fills the modal. */
  readonly flush = input(false);
  readonly closeOnEscape = input(true);
  /** Drop the content after closing so the next open starts fresh. Turn off to keep what the user typed. */
  readonly resetOnClose = input(true);
  /** Fired after the modal closes by any route: the close button, Escape, or the page setting `open` to false. */
  readonly closed = output<void>();

  readonly mounted = signal(false);
  protected readonly shaking = signal(false);
  protected readonly titleId = `md-title-${nextModalId++}`;

  protected readonly width = computed(() => WIDTHS[this.size()]);
  protected readonly dialogClass = computed(() => `ui-modal ui-modal--${this.size()}`);
  protected readonly closeLabel = computed(() => (localeSignal(), t('close')));
  /** Read once per open, so switching to reduced motion in settings applies on the next open. */
  protected readonly dialogOptions = computed(() => {
    this.open();
    return { animationSettings: { effect: 'FadeZoom' as const, duration: prefersReducedMotion() ? 0 : 240 } };
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.unmountTimer);
      clearTimeout(this.shakeTimer);
      clearTimeout(this.focusTimer);
    });
    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        clearTimeout(this.unmountTimer);
        if (isOpen) {
          this.mounted.set(true);
        } else if (this.mounted() && this.resetOnClose()) {
          this.unmountTimer = setTimeout(() => this.mounted.set(false), UNMOUNT_DELAY_MS);
        }
      });
    });
  }

  close(): void {
    this.open.set(false);
  }

  /** Nudges the modal sideways. Call it when a submit is refused. */
  shake(): void {
    clearTimeout(this.shakeTimer);
    this.shaking.set(false);
    this.shakeTimer = setTimeout(() => this.shaking.set(true), 0);
  }

  /** Moves focus to the first control of a field that shows an error. Returns whether one was found. */
  focusInvalid(): boolean {
    const target = this.root()?.nativeElement.querySelector<HTMLElement>(
      '.is-invalid input, .is-invalid textarea, .is-invalid select, .is-invalid [contenteditable="true"]',
    );
    target?.focus();
    return !!target;
  }

  /** The usual reaction to a refused submit: nudge the modal and focus the first field that needs attention. */
  reject(): void {
    this.shake();
    this.focusSoon(0);
  }

  /** The error styling lands on the next render, so look again a few times until a field shows it. */
  private focusSoon(attempt: number): void {
    clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      if (!this.focusInvalid() && attempt < 6) this.focusSoon(attempt + 1);
    }, attempt === 0 ? 0 : 40);
  }

  protected onClosed(): void {
    if (this.open()) this.open.set(false);
    this.closed.emit();
  }

  protected onAnimationEnd(event: AnimationEvent): void {
    if (event.target === event.currentTarget && event.animationName === 'ui-shake') this.shaking.set(false);
  }
}
