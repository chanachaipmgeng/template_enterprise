import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfRichTextEditorComponent, SF_RTE_SOURCE_PROVIDERS, SF_RTE_TOOLBAR_PROVIDERS } from '../../../sf/sf-rich-text-editor/sf-rich-text-editor';
import { FormFieldComponent } from '../../form-field/form-field';
import { RatingStarsComponent } from '../../rating/rating-stars';
import { ModalActionsComponent } from '../modal-actions';
import { ModalFormComponent } from '../modal-form';
import { rteTextLength } from '../modal-model';
import { ModalComponent } from '../modal';

export interface FeedbackValue {
  rating: number;
  topic: string;
  message: string;
  canContact: boolean;
}

const EMPTY: FeedbackValue = { rating: 0, topic: 'general', message: '', canContact: false };
const MAX = 600;

/** Feedback with a star rating, a topic and a rich-text message. Used from the shell user menu. */
@Component({
  selector: 'app-modal-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [...SF_RTE_TOOLBAR_PROVIDERS, ...SF_RTE_SOURCE_PROVIDERS],
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, RatingStarsComponent, SfDropdownComponent, SfRichTextEditorComponent, SfCheckboxComponent],
  template: `
    <app-modal #m [(open)]="open" [title]="copy().title" [subtitle]="copy().subtitle" size="md">
      @if (m.mounted()) {
        <app-modal-form [label]="copy().title">
          <app-form-field [label]="copy().rating" [required]="true" [error]="shown().rating">
            <app-rating-stars [value]="value().rating" [allowReset]="true" size="lg" (valueChange)="patch({ rating: $event })" />
          </app-form-field>
          <app-form-field [label]="copy().topic">
            <app-sf-dropdown [data]="topics()" [value]="value().topic" (valueChange)="patch({ topic: $event })" />
          </app-form-field>
          <app-form-field [label]="copy().message" [required]="true" [error]="shown().message">
            <app-sf-rich-text-editor [value]="value().message" height="150px" [placeholder]="copy().placeholder" (valueChange)="patch({ message: $event })" />
            <span class="fb-count" [class.is-over]="length() > max" aria-live="polite">{{ length() }} / {{ max }}</span>
          </app-form-field>
          <app-sf-checkbox [label]="copy().contact" [checked]="value().canContact" (checkedChange)="patch({ canContact: $event })" />
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer [submitLabel]="copy().send" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .fb-count { display: block; margin-top: var(--space-1); color: var(--muted); font-size: var(--text-xs); text-align: end; font-variant-numeric: tabular-nums; }
    .fb-count.is-over { color: var(--bad); font-weight: 700; }
  `,
})
export class ModalFeedbackComponent {
  readonly open = model(false);
  readonly saved = output<FeedbackValue>();

  protected readonly max = MAX;
  protected readonly value = signal<FeedbackValue>({ ...EMPTY });
  protected readonly attempted = signal(false);
  protected readonly length = computed(() => rteTextLength(this.value().message));

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('modalFeedbackTitle'),
    subtitle: t('modalFeedbackSubtitle'),
    rating: t('modalFeedbackRating'),
    topic: t('modalFeedbackTopic'),
    message: t('modalFeedbackMessage'),
    placeholder: t('modalFeedbackPlaceholder'),
    contact: t('modalFeedbackContact'),
    send: t('modalFeedbackSend'),
  }));
  protected readonly topics = computed(() => (localeSignal(), [
    { id: 'general', text: t('modalFeedbackTopicGeneral') },
    { id: 'bug', text: t('modalFeedbackTopicBug') },
    { id: 'idea', text: t('modalFeedbackTopicIdea') },
  ]));

  private readonly errors = computed(() => {
    localeSignal();
    return {
      rating: this.value().rating > 0 ? '' : t('modalFeedbackPickRating'),
      message: this.length() === 0 ? t('modalFieldRequired') : this.length() > MAX ? t('modalFeedbackTooLong') : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { rating: '', message: '' }));

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.value.set({ ...EMPTY });
          this.attempted.set(false);
        });
      }
    });
  }

  protected patch(change: Partial<FeedbackValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected submit(frame: ModalComponent): void {
    this.attempted.set(true);
    const errors = this.errors();
    if (errors.rating || errors.message) {
      frame.reject();
      return;
    }
    this.saved.emit(this.value());
    frame.close();
  }
}
