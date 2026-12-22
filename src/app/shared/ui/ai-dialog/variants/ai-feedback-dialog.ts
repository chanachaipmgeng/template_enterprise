import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../../modal/modal-actions';
import { ModalFormComponent } from '../../modal/modal-form';
import { ModalComponent } from '../../modal/modal';
import { canSendFeedback, toggleReason, type FeedbackReason } from '../ai-dialog-model';
import { AI_FEEDBACK_REASONS } from '../ai-dialog-samples';

export interface AiFeedback {
  reasons: FeedbackReason[];
  other: string;
}

const MAX = 300;

let nextFeedbackId = 1;

/**
 * "Feedback for improvement" on an AI answer: a few common reasons as checkboxes and an optional note. It can be sent
 * with at least one reason or some words; sending an empty form shakes the dialog and says what is missing. Opened
 * from the thumbs-down on a chat reply, for example. Distinct from `app-modal-feedback`, which collects a star rating.
 */
@Component({
  selector: 'app-ai-feedback-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, SfCheckboxComponent],
  template: `
    <app-modal #m [(open)]="open" [title]="copy().title" [subtitle]="copy().subtitle" size="sm">
      @if (m.mounted()) {
        <app-modal-form>
          <fieldset class="fd-reasons" [class.is-invalid]="!!shown()">
            <legend class="fd-legend">{{ copy().legend }}</legend>
            @for (reason of reasons(); track reason.id) {
              <app-sf-checkbox [label]="reason.text" [checked]="picked().includes(reason.id)" (checkedChange)="toggle(reason.id)" />
            }
            @if (shown()) {
              <p class="fd-error ui-pop" role="alert">{{ shown() }}</p>
            }
          </fieldset>
          <app-form-field [label]="copy().other" [controlId]="otherId">
            <textarea
              class="e-input fd-other"
              rows="4"
              [id]="otherId"
              [attr.maxlength]="max"
              [placeholder]="copy().otherPlaceholder"
              [value]="other()"
              (input)="other.set($any($event.target).value)"
            ></textarea>
            <span class="fd-count" aria-live="polite">{{ other().length }} / {{ max }}</span>
          </app-form-field>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer [submitLabel]="copy().submit" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .fd-reasons { display: grid; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
    .fd-legend { padding: 0; margin-bottom: var(--space-1); font-size: var(--text-sm); font-weight: 600; }
    .fd-error { margin: 0; color: var(--bad); font-size: var(--text-sm); }
    .fd-other { width: 100%; min-height: 6rem; resize: vertical; font: inherit; }
    .fd-count { display: block; margin-top: var(--space-1); color: var(--muted); font-size: var(--text-xs); text-align: end; font-variant-numeric: tabular-nums; }
  `,
})
export class AiFeedbackDialogComponent {
  readonly open = model(false);
  readonly sent = output<AiFeedback>();

  protected readonly max = MAX;
  protected readonly otherId = `fd-other-${nextFeedbackId++}`;
  protected readonly picked = signal<readonly FeedbackReason[]>([]);
  protected readonly other = signal('');
  private readonly attempted = signal(false);

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('aiDlgFeedbackTitle'),
    subtitle: t('aiDlgFeedbackSubtitle'),
    legend: t('aiDlgFeedbackLegend'),
    other: t('aiDlgFeedbackOther'),
    otherPlaceholder: t('aiDlgFeedbackPlaceholder'),
    submit: t('aiDlgFeedbackSubmit'),
    needOne: t('aiDlgFeedbackNeedOne'),
  }));
  protected readonly reasons = computed(() => (localeSignal(), AI_FEEDBACK_REASONS.map((r) => ({ id: r.id, text: t(r.key) }))));
  protected readonly shown = computed(() => (this.attempted() && !canSendFeedback(this.picked(), this.other()) ? this.copy().needOne : ''));

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.picked.set([]);
          this.other.set('');
          this.attempted.set(false);
        });
      }
    });
  }

  protected toggle(id: FeedbackReason): void {
    this.picked.update((list) => toggleReason(list, id));
  }

  protected submit(frame: ModalComponent): void {
    this.attempted.set(true);
    if (!canSendFeedback(this.picked(), this.other())) {
      frame.reject();
      return;
    }
    this.sent.emit({ reasons: [...this.picked()], other: this.other().trim() });
    frame.close();
  }
}
