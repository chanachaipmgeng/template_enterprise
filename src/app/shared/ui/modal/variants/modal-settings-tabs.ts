import { ChangeDetectionStrategy, Component, effect, model, output, signal, untracked } from '@angular/core';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfSwitchComponent } from '../../../sf/sf-switch/sf-switch';
import { SfTabsComponent } from '../../../sf/sf-tabs/sf-tabs';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ModalActionsComponent } from '../modal-actions';
import { ModalPhotoComponent } from '../modal-photo';
import { MODAL_TIMEZONES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface SettingsTabsValue {
  name: string;
  nickname: string;
  notifyEmail: boolean;
  notifyPush: boolean;
  digest: boolean;
  forwardOn: boolean;
  forwardTo: string;
  timezone: string;
  language: string;
  density: string;
  theme: string;
}

const EMPTY: SettingsTabsValue = {
  name: 'สมชาย ใจดี',
  nickname: 'ชาย',
  notifyEmail: true,
  notifyPush: false,
  digest: true,
  forwardOn: false,
  forwardTo: '',
  timezone: 'bkk',
  language: 'th',
  density: 'comfortable',
  theme: 'system',
};
const LANGUAGES = [
  { id: 'th', text: 'ไทย' },
  { id: 'en', text: 'English' },
];
const DENSITIES = [
  { id: 'comfortable', text: 'สบายตา' },
  { id: 'compact', text: 'กะทัดรัด' },
];
const THEMES = [
  { id: 'system', text: 'ตามระบบ' },
  { id: 'light', text: 'สว่าง' },
  { id: 'dark', text: 'มืด' },
];

/** Five-tab settings sheet on `app-sf-tabs`. Every tab keeps its values while you switch, and one Save covers them all. */
@Component({
  selector: 'app-modal-settings-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalPhotoComponent, FormFieldComponent, SfTabsComponent, SfTextboxComponent, SfDropdownComponent, SfSwitchComponent],
  template: `
    <app-modal #m [(open)]="open" title="การตั้งค่าของฉัน" subtitle="โปรไฟล์ การแจ้งเตือน และการแสดงผล" size="lg">
      @if (m.mounted()) {
        <app-sf-tabs
          class="ui-fade"
          [items]="[
            { text: 'โปรไฟล์', template: profile },
            { text: 'การแจ้งเตือน', template: notices },
            { text: 'ส่งต่ออีเมล', template: forward },
            { text: 'บัญชี', template: account },
            { text: 'การแสดงผล', template: display }
          ]"
        />
        <ng-template #profile>
          <div class="st-pane ui-modal-stack">
            <app-modal-photo [name]="value().name" personId="settings-me" />
            <app-form-field label="ชื่อ-นามสกุล">
              <app-sf-textbox [value]="value().name" (valueChange)="patch({ name: $event })" />
            </app-form-field>
            <app-form-field label="ชื่อเล่น">
              <app-sf-textbox [value]="value().nickname" (valueChange)="patch({ nickname: $event })" />
            </app-form-field>
          </div>
        </ng-template>
        <ng-template #notices>
          <div class="st-pane ui-modal-stack">
            <div class="st-line"><span>แจ้งเตือนทางอีเมล</span><app-sf-switch ariaLabel="แจ้งเตือนทางอีเมล" [checked]="value().notifyEmail" (checkedChange)="patch({ notifyEmail: $event })" /></div>
            <div class="st-line"><span>แจ้งเตือนแบบพุช</span><app-sf-switch ariaLabel="แจ้งเตือนแบบพุช" [checked]="value().notifyPush" (checkedChange)="patch({ notifyPush: $event })" /></div>
            <div class="st-line"><span>สรุปรายสัปดาห์</span><app-sf-switch ariaLabel="สรุปรายสัปดาห์" [checked]="value().digest" (checkedChange)="patch({ digest: $event })" /></div>
          </div>
        </ng-template>
        <ng-template #forward>
          <div class="st-pane ui-modal-stack">
            <div class="st-line"><span>ส่งต่ออีเมลที่ได้รับ</span><app-sf-switch ariaLabel="ส่งต่ออีเมลที่ได้รับ" [checked]="value().forwardOn" (checkedChange)="patch({ forwardOn: $event })" /></div>
            <app-form-field label="ส่งไปที่" hint="เปิดสวิตช์ก่อนจึงกรอกได้">
              <app-sf-textbox type="email" [disabled]="!value().forwardOn" [value]="value().forwardTo" placeholder="name@company.com" (valueChange)="patch({ forwardTo: $event })" />
            </app-form-field>
          </div>
        </ng-template>
        <ng-template #account>
          <div class="st-pane ui-modal-stack">
            <app-form-field label="ภาษา">
              <app-sf-dropdown [data]="languages" [value]="value().language" (valueChange)="patch({ language: $event })" />
            </app-form-field>
            <app-form-field label="เขตเวลา">
              <app-sf-dropdown [data]="timezones" [value]="value().timezone" (valueChange)="patch({ timezone: $event })" />
            </app-form-field>
          </div>
        </ng-template>
        <ng-template #display>
          <div class="st-pane ui-modal-stack">
            <app-form-field label="ธีม">
              <app-sf-dropdown [data]="themes" [value]="value().theme" (valueChange)="patch({ theme: $event })" />
            </app-form-field>
            <app-form-field label="ความหนาแน่น">
              <app-sf-dropdown [data]="densities" [value]="value().density" (valueChange)="patch({ density: $event })" />
            </app-form-field>
          </div>
        </ng-template>
      }
      @if (m.mounted()) {
        <app-modal-actions footer (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .st-pane { padding: var(--space-4) 0 var(--space-1); }
    .st-line { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-2) 0; border-bottom: 1px solid var(--line); }
  `,
})
export class ModalSettingsTabsComponent {
  readonly open = model(false);
  readonly saved = output<SettingsTabsValue>();

  protected readonly languages = LANGUAGES;
  protected readonly densities = DENSITIES;
  protected readonly themes = THEMES;
  protected readonly timezones = MODAL_TIMEZONES;
  protected readonly value = signal<SettingsTabsValue>({ ...EMPTY });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.value.set({ ...EMPTY }));
    });
  }

  protected patch(change: Partial<SettingsTabsValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected submit(frame: ModalComponent): void {
    this.saved.emit(this.value());
    frame.close();
  }
}
