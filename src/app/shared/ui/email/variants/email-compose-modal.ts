import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ModalComponent } from '../../modal/modal';
import { EmailComposeComponent } from '../email-compose';
import type { EmailDraft } from '../email-model';

/**
 * The composer in a modal: "ข้อความใหม่" with the form inside. The form is built when the modal opens, so each
 * opening starts from `initial` (empty for a new message, filled for a reply or a forward). Closing the modal
 * after a message is sent, or after Discard, leaves nothing behind.
 */
@Component({
  selector: 'app-email-compose-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, EmailComposeComponent],
  template: `
    <app-modal #frame [(open)]="open" [title]="heading()" size="lg">
      @if (frame.mounted()) {
        <app-email-compose
          [embedded]="true"
          [initial]="initial()"
          (sent)="sent.emit($event)"
          (discarded)="frame.close()"
        />
      }
    </app-modal>
  `,
})
export class EmailComposeModalComponent {
  readonly open = model(false);
  readonly initial = input<Partial<EmailDraft> | null>(null);
  readonly title = input('');
  readonly sent = output<EmailDraft>();

  protected readonly heading = computed(() => this.title() || (localeSignal(), t('emailNewMessage')));
}
