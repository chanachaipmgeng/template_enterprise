import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfMultiSelectComponent } from '../../../sf/sf-multiselect/sf-multiselect';
import { SfSwitchComponent } from '../../../sf/sf-switch/sf-switch';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalCollapseComponent } from '../modal-collapse';
import { emailError, requiredError } from '../modal-model';
import { MODAL_ROLES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface TeamMemberValue {
  name: string;
  email: string;
  role: string;
  workspace: string;
  projects: string[];
  password: string;
  twoFactor: boolean;
  resources: string[];
}

const EMPTY: TeamMemberValue = { name: '', email: '', role: 'editor', workspace: 'main', projects: [], password: '', twoFactor: true, resources: ['docs'] };
const WORKSPACES = [
  { id: 'main', text: 'พื้นที่ทำงานหลัก' },
  { id: 'sales', text: 'ทีมขาย' },
  { id: 'ops', text: 'ปฏิบัติการ' },
];
const PROJECTS = [
  { value: 'portal', text: 'พอร์ทัลลูกค้า' },
  { value: 'billing', text: 'ระบบเรียกเก็บเงิน' },
  { value: 'reports', text: 'รายงานผู้บริหาร' },
];
const RESOURCES = [
  { id: 'docs', label: 'เอกสารและไฟล์ร่วม' },
  { id: 'calendar', label: 'ปฏิทินทีม' },
  { id: 'billing', label: 'ข้อมูลการเงิน' },
  { id: 'audit', label: 'บันทึกการใช้งาน' },
];

/** Add-a-member form folded into four accordion sections. One section is open at a time; a check marks the finished ones. */
@Component({
  selector: 'app-modal-team-member',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalCollapseComponent, FormFieldComponent, SfTextboxComponent, SfDropdownComponent, SfMultiSelectComponent, SfSwitchComponent, SfCheckboxComponent],
  template: `
    <app-modal #m [(open)]="open" title="เพิ่มสมาชิกทีม" subtitle="กรอกทีละส่วน ส่วนที่เสร็จแล้วมีเครื่องหมายถูก" size="md">
      @if (m.mounted()) {
        <div class="tm ui-modal-stack">
          <app-modal-collapse title="ข้อมูลผู้ใช้" subtitle="ชื่อ อีเมล และบทบาท" [open]="step() === 0" [done]="doneUser()" (openChange)="toggle(0, $event)">
            <div class="tm-fields">
              <app-form-field label="ชื่อ-นามสกุล" [required]="true" [error]="shown().name">
                <app-sf-textbox [value]="value().name" (valueChange)="patch({ name: $event })" />
              </app-form-field>
              <app-form-field label="อีเมล" [required]="true" [error]="shown().email">
                <app-sf-textbox type="email" [value]="value().email" (valueChange)="patch({ email: $event })" />
              </app-form-field>
              <app-form-field label="บทบาท">
                <app-sf-dropdown [data]="roles" [value]="value().role" (valueChange)="patch({ role: $event })" />
              </app-form-field>
            </div>
          </app-modal-collapse>
          <app-modal-collapse title="สิทธิ์พื้นที่ทำงาน" subtitle="พื้นที่และโครงการที่เข้าถึงได้" [open]="step() === 1" [done]="value().projects.length > 0" (openChange)="toggle(1, $event)">
            <div class="tm-fields">
              <app-form-field label="พื้นที่ทำงาน">
                <app-sf-dropdown [data]="workspaces" [value]="value().workspace" (valueChange)="patch({ workspace: $event })" />
              </app-form-field>
              <app-form-field label="โครงการ">
                <app-sf-multiselect [items]="projects" [value]="value().projects" placeholder="เลือกโครงการ" (valueChange)="patch({ projects: $event })" />
              </app-form-field>
            </div>
          </app-modal-collapse>
          <app-modal-collapse title="ความปลอดภัย" subtitle="รหัสผ่านชั่วคราวและการยืนยันตัวตน" [open]="step() === 2" [done]="value().password.length >= 8" (openChange)="toggle(2, $event)">
            <div class="tm-fields">
              <app-form-field label="รหัสผ่านชั่วคราว" hint="อย่างน้อย 8 ตัวอักษร ผู้ใช้ต้องเปลี่ยนเมื่อเข้าครั้งแรก" [error]="shown().password">
                <app-sf-textbox type="password" [value]="value().password" (valueChange)="patch({ password: $event })" />
              </app-form-field>
              <div class="tm-switch">
                <app-sf-switch ariaLabel="บังคับยืนยันตัวตนสองขั้น" [checked]="value().twoFactor" (checkedChange)="patch({ twoFactor: $event })" />
                <span>บังคับยืนยันตัวตนสองขั้น</span>
              </div>
            </div>
          </app-modal-collapse>
          <app-modal-collapse title="ทรัพยากร" subtitle="ข้อมูลที่เปิดให้ดู" [open]="step() === 3" [done]="value().resources.length > 0" (openChange)="toggle(3, $event)">
            <div class="tm-fields">
              @for (item of resources; track item.id) {
                <app-sf-checkbox [label]="item.label" [checked]="value().resources.includes(item.id)" (checkedChange)="setResource(item.id, $event)" />
              }
            </div>
          </app-modal-collapse>
        </div>
      }
      @if (m.mounted()) {
        <app-modal-actions footer submitLabel="เพิ่มสมาชิก" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .tm { gap: var(--space-2-5); }
    .tm-fields { display: grid; gap: var(--space-3); }
    .tm-switch { display: flex; align-items: center; gap: var(--space-2-5); font-size: var(--text-sm); }
  `,
})
export class ModalTeamMemberComponent {
  readonly open = model(false);
  readonly saved = output<TeamMemberValue>();

  protected readonly roles = MODAL_ROLES;
  protected readonly workspaces = WORKSPACES;
  protected readonly projects = PROJECTS;
  protected readonly resources = RESOURCES;

  protected readonly value = signal<TeamMemberValue>({ ...EMPTY });
  protected readonly step = signal(0);
  protected readonly attempted = signal(false);

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    return {
      name: requiredError(current.name, t('modalFieldRequired')),
      email: requiredError(current.email, t('modalFieldRequired')) || emailError(current.email, t('modalEmailInvalid')),
      password: current.password && current.password.length < 8 ? 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร' : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { name: '', email: '', password: '' }));
  protected readonly doneUser = computed(() => !this.errors().name && !this.errors().email);

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.value.set({ ...EMPTY });
          this.step.set(0);
          this.attempted.set(false);
        });
      }
    });
  }

  protected patch(change: Partial<TeamMemberValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected setResource(id: string, on: boolean): void {
    const rest = this.value().resources.filter((item) => item !== id);
    this.patch({ resources: on ? [...rest, id] : rest });
  }

  /** Opening one section closes the others; closing the open one leaves none open. */
  protected toggle(index: number, open: boolean): void {
    this.step.set(open ? index : -1);
  }

  protected submit(frame: ModalComponent): void {
    this.attempted.set(true);
    const errors = this.errors();
    if (errors.name || errors.email || errors.password) {
      this.step.set(errors.name || errors.email ? 0 : 2);
      frame.reject();
      return;
    }
    this.saved.emit(this.value());
    frame.close();
  }
}
