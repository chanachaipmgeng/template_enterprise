import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfRichTextEditorComponent, SF_RTE_SOURCE_PROVIDERS, SF_RTE_TOOLBAR_PROVIDERS } from '../../../sf/sf-rich-text-editor/sf-rich-text-editor';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalFormComponent } from '../modal-form';
import { hasErrors, requiredError, rteTextLength } from '../modal-model';
import { MODAL_PEOPLE, MODAL_PRIORITIES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface TicketValue {
  reporter: string;
  assignee: string;
  subject: string;
  description: string;
  priority: string;
  due: Date | null;
}

const EMPTY: TicketValue = { reporter: 'p1', assignee: '', subject: '', description: '', priority: 'normal', due: null };
export const TICKET_DESCRIPTION_MAX = 500;

/** Support ticket in one column with a rich-text description. The counter shows visible characters and turns red past the limit. */
@Component({
  selector: 'app-modal-ticket',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [...SF_RTE_TOOLBAR_PROVIDERS, ...SF_RTE_SOURCE_PROVIDERS],
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, SfTextboxComponent, SfDropdownComponent, SfDatepickerComponent, SfRichTextEditorComponent],
  template: `
    <app-modal #m [(open)]="open" title="สร้างตั๋วแจ้งปัญหา" subtitle="อธิบายปัญหาให้ชัด ทีมจะตอบกลับทางอีเมล" size="md">
      @if (m.mounted()) {
        <app-modal-form label="ตั๋วแจ้งปัญหา">
          <app-form-field label="ผู้แจ้ง">
            <app-sf-dropdown [data]="people" [value]="value().reporter" (valueChange)="patch({ reporter: $event })" />
          </app-form-field>
          <app-form-field label="หัวข้อ" [required]="true" [error]="shown().subject">
            <app-sf-textbox [value]="value().subject" placeholder="สรุปปัญหาสั้นๆ" (valueChange)="patch({ subject: $event })" />
          </app-form-field>
          <app-form-field label="รายละเอียด" [required]="true" [error]="shown().description">
            <app-sf-rich-text-editor [value]="value().description" height="170px" placeholder="เกิดอะไรขึ้น ทำอะไรก่อนหน้านั้น" (valueChange)="patch({ description: $event })" />
            <span class="tk-count" [class.is-over]="length() > max" aria-live="polite">{{ length() }} / {{ max }}</span>
          </app-form-field>
          <app-form-field label="ผู้รับเรื่อง">
            <app-sf-dropdown [data]="people" [value]="value().assignee" placeholder="ยังไม่ระบุ" (valueChange)="patch({ assignee: $event })" />
          </app-form-field>
          <app-form-field label="ความสำคัญ">
            <app-sf-dropdown [data]="priorities" [value]="value().priority" (valueChange)="patch({ priority: $event })" />
          </app-form-field>
          <app-form-field label="กำหนดเสร็จ">
            <app-sf-datepicker [value]="value().due" [min]="today" (valueChange)="patch({ due: $event })" />
          </app-form-field>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer submitLabel="ส่งตั๋ว" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .tk-count { display: block; margin-top: var(--space-1); color: var(--muted); font-size: var(--text-xs); text-align: end; font-variant-numeric: tabular-nums; }
    .tk-count.is-over { color: var(--bad); font-weight: 700; }
  `,
})
export class ModalTicketComponent {
  readonly open = model(false);
  readonly saved = output<TicketValue>();

  protected readonly people = MODAL_PEOPLE;
  protected readonly priorities = MODAL_PRIORITIES;
  protected readonly max = TICKET_DESCRIPTION_MAX;
  protected readonly today = new Date();
  protected readonly value = signal<TicketValue>({ ...EMPTY });
  protected readonly attempted = signal(false);
  protected readonly length = computed(() => rteTextLength(this.value().description));

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    return {
      subject: requiredError(current.subject, t('modalFieldRequired')),
      description: this.length() === 0 ? t('modalFieldRequired') : this.length() > TICKET_DESCRIPTION_MAX ? `ยาวเกิน ${TICKET_DESCRIPTION_MAX} ตัวอักษร` : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { subject: '', description: '' }));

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

  protected patch(change: Partial<TicketValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected submit(frame: ModalComponent): void {
    this.attempted.set(true);
    if (hasErrors(this.errors())) {
      frame.reject();
      return;
    }
    this.saved.emit(this.value());
    frame.close();
  }
}
