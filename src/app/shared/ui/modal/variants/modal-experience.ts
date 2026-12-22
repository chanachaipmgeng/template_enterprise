import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfTextAreaComponent } from '../../../sf/sf-textarea/sf-textarea';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalFormComponent } from '../modal-form';
import { hasErrors, requiredError } from '../modal-model';
import { MODAL_LOCATIONS } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface ExperienceValue {
  title: string;
  company: string;
  location: string;
  start: Date | null;
  end: Date | null;
  current: boolean;
  summary: string;
}

const EMPTY: ExperienceValue = { title: '', company: '', location: '', start: null, end: null, current: false, summary: '' };

/** Work experience in two columns. "I work here now" turns the end date off and clears it. */
@Component({
  selector: 'app-modal-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, SfTextboxComponent, SfDropdownComponent, SfDatepickerComponent, SfCheckboxComponent, SfTextAreaComponent],
  template: `
    <app-modal #m [(open)]="open" title="เพิ่มประสบการณ์ทำงาน" subtitle="ตำแหน่งที่เคยทำและช่วงเวลา" size="lg">
      @if (m.mounted()) {
        <app-modal-form [columns]="2" label="ประสบการณ์ทำงาน">
          <app-form-field label="ตำแหน่ง" [required]="true" [error]="shown().title">
            <app-sf-textbox [value]="value().title" placeholder="เช่น นักพัฒนาอาวุโส" (valueChange)="patch({ title: $event })" />
          </app-form-field>
          <app-form-field label="บริษัท" [required]="true" [error]="shown().company">
            <app-sf-textbox [value]="value().company" (valueChange)="patch({ company: $event })" />
          </app-form-field>
          <app-form-field label="สถานที่ทำงาน">
            <app-sf-dropdown [data]="locations" [value]="value().location" placeholder="เลือกจังหวัด" (valueChange)="patch({ location: $event })" />
          </app-form-field>
          <div class="ex-current">
            <app-sf-checkbox label="ฉันทำงานที่นี่อยู่ในปัจจุบัน" [checked]="value().current" (checkedChange)="setCurrent($event)" />
          </div>
          <app-form-field label="วันที่เริ่ม" [required]="true" [error]="shown().start">
            <app-sf-datepicker [value]="value().start" (valueChange)="patch({ start: $event })" />
          </app-form-field>
          <app-form-field label="วันที่สิ้นสุด" [error]="shown().end" [hint]="value().current ? 'ปิดไว้เพราะยังทำงานอยู่' : ''">
            <app-sf-datepicker [value]="value().end" [min]="value().start" [disabled]="value().current" (valueChange)="patch({ end: $event })" />
          </app-form-field>
          <app-form-field class="ui-modal-full" label="สรุปหน้าที่">
            <app-sf-textarea [value]="value().summary" [rows]="3" [maxLength]="300" (valueChange)="patch({ summary: $event })" />
          </app-form-field>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `.ex-current { align-self: end; padding-bottom: var(--space-2); }`,
})
export class ModalExperienceComponent {
  readonly open = model(false);
  readonly saved = output<ExperienceValue>();

  protected readonly locations = MODAL_LOCATIONS;
  protected readonly value = signal<ExperienceValue>({ ...EMPTY });
  protected readonly attempted = signal(false);

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    const required = t('modalFieldRequired');
    return {
      title: requiredError(current.title, required),
      company: requiredError(current.company, required),
      start: current.start ? '' : required,
      end: !current.current && current.start && current.end && current.end < current.start ? 'วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม' : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { title: '', company: '', start: '', end: '' }));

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

  protected patch(change: Partial<ExperienceValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected setCurrent(current: boolean): void {
    this.patch(current ? { current, end: null } : { current });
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
