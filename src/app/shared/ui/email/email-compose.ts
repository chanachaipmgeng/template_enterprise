import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import { localeSignal, t } from '../../../core/i18n';
import { prefersReducedMotion } from '../../motion/count-up';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfDropdownComponent } from '../../sf/sf-dropdown/sf-dropdown';
import { SF_RTE_SOURCE_PROVIDERS, SF_RTE_TOOLBAR_PROVIDERS, SfRichTextEditorComponent } from '../../sf/sf-rich-text-editor/sf-rich-text-editor';
import { SfTextboxComponent } from '../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../form-field/form-field';
import { ListGlyphComponent } from '../list/list-glyph';
import { EmailAttachmentsComponent } from './email-attachments';
import {
  emptyDraft,
  firstEmailError,
  hasEmailErrors,
  isDraftDirty,
  validateDraft,
  type EmailAttachment,
  type EmailDraft,
  type EmailErrors,
} from './email-model';
import { EmailRecipientsComponent } from './email-recipients';
import { EMAIL_SENDERS, type EmailSender } from './email-samples';

let nextComposeId = 1;
const NO_ERRORS: EmailErrors = { from: '', to: '', cc: '', bcc: '', subject: '', body: '' };

/**
 * The email composer: sender, recipients (with Cc and Bcc that fold open), subject, a rich text body and attachments,
 * then Send or Discard. Pressing Send with a gap shakes the form and moves focus to the first field that needs work.
 * A draft with content is "saved" a moment after the last change (a status line, no server here), and discarding one
 * asks first. After sending, the form gives way to a confirmation with a button for a new message.
 * `initial` fills the form for a reply or a forward. `embedded` drops the panel and heading, for use inside a modal.
 */
@Component({
  selector: 'app-email-compose',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [...SF_RTE_TOOLBAR_PROVIDERS, ...SF_RTE_SOURCE_PROVIDERS],
  imports: [
    FormFieldComponent,
    SfDropdownComponent,
    SfTextboxComponent,
    SfRichTextEditorComponent,
    SfButtonComponent,
    EmailRecipientsComponent,
    EmailAttachmentsComponent,
    ListGlyphComponent,
  ],
  template: `
    <section
      class="ec"
      [class.ui-panel]="!embedded()"
      [class.is-embedded]="embedded()"
      [class.ui-shake]="shaking()"
      [attr.aria-label]="heading()"
      (animationend)="onAnimationEnd($event)"
    >
      @if (!embedded()) {
        <header class="ec-head">
          <h2 class="ec-title">{{ heading() }}</h2>
          <p class="ec-lead">{{ copy().lead }}</p>
        </header>
      }

      @if (sentTo(); as recipients) {
        <div class="ec-sent ui-pop" role="status">
          <span class="ec-sent-icon" aria-hidden="true"><app-list-glyph name="check" /></span>
          <strong>{{ copy().sent }}</strong>
          <span class="ec-sent-to">{{ recipients.join(', ') }}</span>
          <app-sf-button [content]="copy().compose" variant="primary" [stateMotion]="true" (clicked)="reset()" />
        </div>
      } @else {
        @for (key of [version()]; track key) {
          <div class="ec-form ui-modal-stack">
            <div data-field="from">
              <app-form-field [label]="copy().from" [error]="shown().from" [controlId]="id + '-from'">
                <app-sf-dropdown [data]="senders()" [value]="draft().from" (valueChange)="patch({ from: $event })" />
              </app-form-field>
            </div>

            <div class="ec-recipients">
              <div data-field="to">
                <app-form-field [label]="copy().to" [error]="shown().to" [controlId]="id + '-to'">
                  <app-email-recipients
                    [inputId]="id + '-to'"
                    [label]="copy().to"
                    [error]="shown().to"
                    [value]="draft().to"
                    (valueChange)="patch({ to: $event })"
                  />
                </app-form-field>
                <div class="ec-toggles">
                  @if (!showCc()) {
                    <button type="button" class="ec-toggle ui-motion ui-press" (click)="showCc.set(true)">{{ copy().addCc }}</button>
                  }
                  @if (!showBcc()) {
                    <button type="button" class="ec-toggle ui-motion ui-press" (click)="showBcc.set(true)">{{ copy().addBcc }}</button>
                  }
                </div>
              </div>

              <div class="ec-fold" [class.is-open]="showCc()" [attr.inert]="showCc() ? null : ''">
                <div class="ec-fold-inner" data-field="cc">
                  <app-form-field label="Cc" [error]="shown().cc" [controlId]="id + '-cc'">
                    <app-email-recipients [inputId]="id + '-cc'" label="Cc" [error]="shown().cc" [value]="draft().cc" (valueChange)="patch({ cc: $event })" />
                  </app-form-field>
                </div>
              </div>
              <div class="ec-fold" [class.is-open]="showBcc()" [attr.inert]="showBcc() ? null : ''">
                <div class="ec-fold-inner" data-field="bcc">
                  <app-form-field label="Bcc" [error]="shown().bcc" [controlId]="id + '-bcc'">
                    <app-email-recipients [inputId]="id + '-bcc'" label="Bcc" [error]="shown().bcc" [value]="draft().bcc" (valueChange)="patch({ bcc: $event })" />
                  </app-form-field>
                </div>
              </div>
            </div>

            <div data-field="subject">
              <app-form-field [label]="copy().subject" [required]="true" [error]="shown().subject" [controlId]="id + '-subject'">
                <app-sf-textbox [value]="draft().subject" [placeholder]="copy().subjectPlaceholder" (valueChange)="patch({ subject: $event })" />
              </app-form-field>
            </div>

            <div data-field="body">
              <app-form-field [label]="copy().body" [required]="true" [error]="shown().body">
                <app-sf-rich-text-editor
                  [value]="draft().body"
                  [height]="embedded() ? '220px' : '260px'"
                  [placeholder]="copy().bodyPlaceholder"
                  (valueChange)="patch({ body: $event })"
                />
              </app-form-field>
            </div>

            <app-email-attachments [files]="draft().attachments" (filesChange)="patch({ attachments: $event })" />

            <footer class="ec-foot">
              <p class="ec-status" role="status" aria-live="polite">
                @if (saveState() === 'saving') {
                  {{ copy().saving }}
                } @else if (saveState() === 'saved') {
                  <app-list-glyph name="check" />{{ copy().saved }}
                }
              </p>
              <div class="ec-buttons">
                <app-sf-button [content]="copy().discard" [disabled]="busy()" [stateMotion]="true" (clicked)="discard()" />
                <app-sf-button [content]="copy().send" variant="primary" [loading]="busy()" [disabled]="busy()" [stateMotion]="true" (clicked)="send()" />
              </div>
            </footer>
          </div>
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ec { --panel-pad: var(--space-5); display: grid; gap: var(--space-4); min-width: 0; }
    .ec.is-embedded { padding: var(--space-4) var(--space-5) var(--space-5); }
    .ec-head { display: grid; gap: var(--space-0-5); }
    .ec-title { margin: 0; font-size: var(--text-xl); }
    .ec-lead { margin: 0; color: var(--muted); }
    .ec-recipients { display: grid; min-width: 0; }
    .ec-toggles { display: flex; gap: var(--space-2); margin-top: var(--space-1-5); }
    .ec-toggle {
      padding: var(--space-0-5) var(--space-2-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .ec-toggle:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ec-toggle:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ec-fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows calc(var(--ui-dur) * 1.5) var(--ui-ease); }
    .ec-fold.is-open { grid-template-rows: 1fr; }
    .ec-fold-inner { min-height: 0; overflow: hidden; padding-top: 0; }
    .ec-fold.is-open .ec-fold-inner { padding-top: var(--space-3-5); }
    .ec-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }
    .ec-status { display: inline-flex; align-items: center; gap: var(--space-1-5); margin: 0; min-height: 1.4em; color: var(--muted); font-size: var(--text-sm); }
    .ec-buttons { display: flex; gap: var(--space-2); margin-inline-start: auto; }
    .ec-sent { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-8) var(--space-4); text-align: center; }
    .ec-sent-icon {
      display: inline-grid;
      place-items: center;
      width: 52px;
      height: 52px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--good) 20%, transparent);
      color: var(--good);
      font-size: var(--text-xl);
    }
    .ec-sent-to { color: var(--muted); overflow-wrap: anywhere; }
    @media (max-width: 640px) {
      .ec-buttons { width: 100%; }
      .ec-buttons > * { flex: 1; }
    }
  `,
})
export class EmailComposeComponent {
  readonly senders = input<readonly EmailSender[]>(EMAIL_SENDERS);
  /** Fills the form (a reply or a forward). A new value starts the form again from it. */
  readonly initial = input<Partial<EmailDraft> | null>(null);
  readonly title = input('');
  /** No panel and no heading, for use inside a modal. */
  readonly embedded = input(false);
  readonly sent = output<EmailDraft>();
  readonly discarded = output<void>();

  private readonly confirm = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private sendTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly id = `ec-${nextComposeId++}`;
  protected readonly draft = signal<EmailDraft>(emptyDraft(EMAIL_SENDERS[0].id));
  protected readonly version = signal(0);
  protected readonly attempted = signal(false);
  protected readonly busy = signal(false);
  protected readonly shaking = signal(false);
  protected readonly sentTo = signal<readonly string[] | null>(null);
  protected readonly showCc = signal(false);
  protected readonly showBcc = signal(false);
  protected readonly saveState = signal<'idle' | 'saving' | 'saved'>('idle');

  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        lead: t('emailComposeLead'),
        from: t('emailFrom'),
        to: t('emailTo'),
        addCc: t('emailAddCc'),
        addBcc: t('emailAddBcc'),
        subject: t('emailSubject'),
        subjectPlaceholder: t('emailSubjectPlaceholder'),
        body: t('emailBody'),
        bodyPlaceholder: t('emailBodyPlaceholder'),
        send: t('emailSend'),
        discard: t('emailDiscard'),
        discardAsk: t('emailDiscardAsk'),
        saving: t('emailDraftSaving'),
        saved: t('emailDraftSaved'),
        sent: t('emailSent'),
        compose: t('emailCompose'),
        errors: {
          from: t('emailErrFrom'),
          toRequired: t('emailErrTo'),
          invalid: t('emailErrInvalid'),
          subject: t('emailErrSubject'),
          body: t('emailErrBody'),
        },
      }),
  );
  protected readonly heading = computed(() => this.title() || (localeSignal(), t('emailComposeTitle')));
  private readonly errors = computed(() => validateDraft(this.draft(), this.copy().errors));
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : NO_ERRORS));

  constructor() {
    effect(() => {
      const initial = this.initial();
      untracked(() => this.start(initial));
    });

    // A draft with content is "saved" shortly after the last change.
    effect((onCleanup) => {
      const draft = this.draft();
      if (this.sentTo() || !isDraftDirty(draft)) {
        untracked(() => this.saveState.set('idle'));
        return;
      }
      untracked(() => this.saveState.set('saving'));
      const timer = setTimeout(() => this.saveState.set('saved'), prefersReducedMotion() ? 0 : 1200);
      onCleanup(() => clearTimeout(timer));
    });

    this.destroyRef.onDestroy(() => clearTimeout(this.sendTimer));
  }

  /** Clears the form back to what `initial` says (or empty) and shows it again. */
  reset(): void {
    this.start(this.initial());
  }

  protected patch(change: Partial<EmailDraft>): void {
    this.draft.update((current) => ({ ...current, ...change }));
  }

  protected send(): void {
    if (this.busy()) return;
    this.attempted.set(true);
    const errors = this.errors();
    if (hasEmailErrors(errors)) {
      this.shaking.set(true);
      const field = firstEmailError(errors);
      // The form shows the error on the next render; the field is already in the page, so focus it now.
      queueMicrotask(() => this.focusField(field));
      return;
    }
    this.busy.set(true);
    clearTimeout(this.sendTimer);
    this.sendTimer = setTimeout(
      () => {
        this.busy.set(false);
        this.sentTo.set(this.draft().to);
        this.sent.emit(this.draft());
      },
      prefersReducedMotion() ? 0 : 700,
    );
  }

  protected async discard(): Promise<void> {
    if (isDraftDirty(this.draft())) {
      const ok = await this.confirm.ask({
        title: this.copy().discard,
        message: this.copy().discardAsk,
        confirmLabel: this.copy().discard,
      });
      if (!ok) return;
    }
    this.reset();
    this.discarded.emit();
  }

  protected onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'ui-shake') this.shaking.set(false);
  }

  private start(initial: Partial<EmailDraft> | null): void {
    const base = emptyDraft(this.senders()[0]?.id ?? '');
    const next: EmailDraft = { ...base, ...(initial ?? {}), attachments: [...(initial?.attachments ?? [])] as EmailAttachment[] };
    this.draft.set(next);
    this.attempted.set(false);
    this.busy.set(false);
    this.sentTo.set(null);
    this.showCc.set(next.cc.length > 0);
    this.showBcc.set(next.bcc.length > 0);
    this.version.update((value) => value + 1);
  }

  private focusField(field: keyof EmailErrors | null): void {
    if (!field) return;
    const target = this.host.nativeElement.querySelector<HTMLElement>(
      `[data-field="${field}"] input, [data-field="${field}"] [contenteditable="true"], [data-field="${field}"] iframe`,
    );
    target?.focus();
  }
}
