import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfMultiSelectComponent } from '../../../sf/sf-multiselect/sf-multiselect';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalFormComponent } from '../modal-form';
import { emailError, hasErrors, requiredError } from '../modal-model';
import { ModalPhotoComponent } from '../modal-photo';
import { MODAL_JOBS, MODAL_LOCATIONS, MODAL_SOURCES, MODAL_STATUSES, MODAL_TAGS, MODAL_TIMEZONES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface ContactValue {
  name: string;
  email: string;
  phone: string;
  company: string;
  job: string;
  location: string;
  source: string;
  status: string;
  added: Date | null;
  tags: string[];
  timezone: string;
  emailOk: boolean;
  phoneOk: boolean;
}

const EMPTY: ContactValue = {
  name: '',
  email: '',
  phone: '',
  company: '',
  job: '',
  location: '',
  source: '',
  status: 'new',
  added: null,
  tags: [],
  timezone: 'bkk',
  emailOk: true,
  phoneOk: false,
};

/** Two-column contact form: photo, identity, work, lead source, status, tags and communication preferences. */
@Component({
  selector: 'app-modal-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ModalComponent,
    ModalActionsComponent,
    ModalFormComponent,
    ModalPhotoComponent,
    FormFieldComponent,
    SfTextboxComponent,
    SfDropdownComponent,
    SfDatepickerComponent,
    SfMultiSelectComponent,
    SfCheckboxComponent,
  ],
  template: `
    <app-modal #m [(open)]="open" title="ข้อมูลติดต่อ" subtitle="เพิ่มผู้ติดต่อใหม่เข้าสู่รายชื่อลูกค้า" size="lg">
      @if (m.mounted()) {
        <app-modal-form [columns]="2" label="ข้อมูลติดต่อ">
          <app-modal-photo class="ui-modal-full" [name]="value().name" />
          <app-form-field label="ชื่อ-นามสกุล" [required]="true" [error]="shown().name">
            <app-sf-textbox [value]="value().name" placeholder="เช่น สมชาย ใจดี" (valueChange)="patch({ name: $event })" />
          </app-form-field>
          <app-form-field label="อีเมล" [required]="true" [error]="shown().email">
            <app-sf-textbox type="email" [value]="value().email" placeholder="name@company.com" (valueChange)="patch({ email: $event })" />
          </app-form-field>
          <app-form-field label="เบอร์โทร">
            <app-sf-textbox type="tel" [value]="value().phone" placeholder="08x-xxx-xxxx" (valueChange)="patch({ phone: $event })" />
          </app-form-field>
          <app-form-field label="บริษัท">
            <app-sf-textbox [value]="value().company" placeholder="ชื่อบริษัท" (valueChange)="patch({ company: $event })" />
          </app-form-field>
          <app-form-field label="ตำแหน่งงาน">
            <app-sf-dropdown [data]="jobs" [value]="value().job" placeholder="เลือกตำแหน่ง" (valueChange)="patch({ job: $event })" />
          </app-form-field>
          <app-form-field label="จังหวัด">
            <app-sf-dropdown [data]="locations" [value]="value().location" placeholder="เลือกจังหวัด" (valueChange)="patch({ location: $event })" />
          </app-form-field>
          <app-form-field label="ที่มาของลูกค้า" [required]="true" [error]="shown().source">
            <app-sf-dropdown [data]="sources" [value]="value().source" placeholder="เลือกที่มา" (valueChange)="patch({ source: $event })" />
          </app-form-field>
          <app-form-field label="สถานะ">
            <app-sf-dropdown [data]="statuses" [value]="value().status" (valueChange)="patch({ status: $event })" />
          </app-form-field>
          <app-form-field label="วันที่เพิ่ม">
            <app-sf-datepicker [value]="value().added" (valueChange)="patch({ added: $event })" />
          </app-form-field>
          <app-form-field label="เขตเวลา">
            <app-sf-dropdown [data]="timezones" [value]="value().timezone" (valueChange)="patch({ timezone: $event })" />
          </app-form-field>
          <app-form-field class="ui-modal-full" label="แท็ก">
            <app-sf-multiselect [items]="tags" [value]="value().tags" placeholder="เลือกแท็ก" (valueChange)="patch({ tags: $event })" />
          </app-form-field>
          <div class="ui-modal-full mc-checks">
            <app-sf-checkbox label="ติดต่อทางอีเมลได้" [checked]="value().emailOk" (checkedChange)="patch({ emailOk: $event })" />
            <app-sf-checkbox label="ติดต่อทางโทรศัพท์ได้" [checked]="value().phoneOk" (checkedChange)="patch({ phoneOk: $event })" />
          </div>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer submitLabel="เพิ่มผู้ติดต่อ" (cancelled)="m.close()" (submitted)="submit(m)">
          ช่อง * จำเป็นต้องกรอก
        </app-modal-actions>
      }
    </app-modal>
  `,
  styles: `.mc-checks { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); }`,
})
export class ModalContactComponent {
  readonly open = model(false);
  readonly saved = output<ContactValue>();

  protected readonly jobs = MODAL_JOBS;
  protected readonly locations = MODAL_LOCATIONS;
  protected readonly sources = MODAL_SOURCES;
  protected readonly statuses = MODAL_STATUSES;
  protected readonly tags = MODAL_TAGS.map((tag) => ({ value: tag.id, text: tag.text }));
  protected readonly timezones = MODAL_TIMEZONES;

  protected readonly value = signal<ContactValue>({ ...EMPTY });
  protected readonly attempted = signal(false);

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    return {
      name: requiredError(current.name, t('modalFieldRequired')),
      email: requiredError(current.email, t('modalFieldRequired')) || emailError(current.email, t('modalEmailInvalid')),
      source: requiredError(current.source, t('modalFieldRequired')),
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { name: '', email: '', source: '' }));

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

  protected patch(change: Partial<ContactValue>): void {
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
