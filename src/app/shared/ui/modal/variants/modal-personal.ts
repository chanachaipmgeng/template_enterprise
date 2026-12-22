import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { thaiNationalIdError, thaiPhoneError } from '../../../../core/thai-validators';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfTextAreaComponent } from '../../../sf/sf-textarea/sf-textarea';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalFormComponent } from '../modal-form';
import { emailError, hasErrors, requiredError } from '../modal-model';
import { MODAL_LOCATIONS } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface PersonalValue {
  first: string;
  last: string;
  email: string;
  phone: string;
  nationalId: string;
  birthday: Date | null;
  province: string;
  about: string;
}

const EMPTY: PersonalValue = { first: '', last: '', email: '', phone: '', nationalId: '', birthday: null, province: '', about: '' };

/** One-column personal details. Phone and national ID are checked with `thai-validators` once the user has tried to save. */
@Component({
  selector: 'app-modal-personal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, SfTextboxComponent, SfDropdownComponent, SfDatepickerComponent, SfTextAreaComponent],
  template: `
    <app-modal #m [(open)]="open" title="ข้อมูลส่วนตัว" subtitle="ใช้ในเอกสารและการติดต่อของคุณ" size="sm">
      @if (m.mounted()) {
        <app-modal-form label="ข้อมูลส่วนตัว">
          <app-form-field label="ชื่อ" [required]="true" [error]="shown().first">
            <app-sf-textbox [value]="value().first" (valueChange)="patch({ first: $event })" />
          </app-form-field>
          <app-form-field label="นามสกุล" [required]="true" [error]="shown().last">
            <app-sf-textbox [value]="value().last" (valueChange)="patch({ last: $event })" />
          </app-form-field>
          <app-form-field label="อีเมล" [required]="true" [error]="shown().email">
            <app-sf-textbox type="email" [value]="value().email" (valueChange)="patch({ email: $event })" />
          </app-form-field>
          <app-form-field label="เบอร์โทร" hint="ตัวอย่าง 081-234-5678" [error]="shown().phone">
            <app-sf-textbox type="tel" [value]="value().phone" (valueChange)="patch({ phone: $event })" />
          </app-form-field>
          <app-form-field label="เลขบัตรประชาชน" [error]="shown().nationalId">
            <app-sf-textbox [value]="value().nationalId" (valueChange)="patch({ nationalId: $event })" />
          </app-form-field>
          <app-form-field label="วันเกิด">
            <app-sf-datepicker [value]="value().birthday" [max]="today" (valueChange)="patch({ birthday: $event })" />
          </app-form-field>
          <app-form-field label="จังหวัด">
            <app-sf-dropdown [data]="locations" [value]="value().province" placeholder="เลือกจังหวัด" (valueChange)="patch({ province: $event })" />
          </app-form-field>
          <app-form-field label="เกี่ยวกับฉัน">
            <app-sf-textarea [value]="value().about" [rows]="3" [maxLength]="200" (valueChange)="patch({ about: $event })" />
          </app-form-field>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
})
export class ModalPersonalComponent {
  readonly open = model(false);
  readonly saved = output<PersonalValue>();

  protected readonly locations = MODAL_LOCATIONS;
  protected readonly today = new Date();
  protected readonly value = signal<PersonalValue>({ ...EMPTY });
  protected readonly attempted = signal(false);

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    const required = t('modalFieldRequired');
    return {
      first: requiredError(current.first, required),
      last: requiredError(current.last, required),
      email: requiredError(current.email, required) || emailError(current.email, t('modalEmailInvalid')),
      phone: current.phone.trim() ? thaiPhoneError(current.phone) : '',
      nationalId: current.nationalId.trim() ? thaiNationalIdError(current.nationalId) : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { first: '', last: '', email: '', phone: '', nationalId: '' }));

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

  protected patch(change: Partial<PersonalValue>): void {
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
