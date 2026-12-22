import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { SfAutoCompleteComponent } from '../../../shared/sf/sf-autocomplete/sf-autocomplete';
import { SfComboBoxComponent } from '../../../shared/sf/sf-combobox/sf-combobox';
import { SfDateRangePickerComponent, SfDateRangePresetLabels } from '../../../shared/sf/sf-date-range-picker/sf-date-range-picker';
import { SfDateTimePickerComponent } from '../../../shared/sf/sf-date-time-picker/sf-date-time-picker';
import { SfDialogService } from '../../../shared/sf/sf-dialog/sf-dialog.service';
import { SfDropdownTreeComponent } from '../../../shared/sf/sf-dropdown-tree/sf-dropdown-tree';
import { SfFileUploadComponent } from '../../../shared/sf/sf-file-upload/sf-file-upload';
import { SfListBoxComponent } from '../../../shared/sf/sf-list-box/sf-list-box';
import {
  SfMultiColumn,
  SfMultiColumnComboBoxComponent,
} from '../../../shared/sf/sf-multicolumn-combobox/sf-multicolumn-combobox';
import { SfOtpInputComponent } from '../../../shared/sf/sf-otp-input/sf-otp-input';
import { SfProgressButtonComponent } from '../../../shared/sf/sf-progress-button/sf-progress-button';
import { SfRatingComponent } from '../../../shared/sf/sf-rating/sf-rating';
import { SfSignatureComponent } from '../../../shared/sf/sf-signature/sf-signature';
import { SfSplitterComponent } from '../../../shared/sf/sf-splitter/sf-splitter';
import { SfStepperComponent } from '../../../shared/sf/sf-stepper/sf-stepper';
import { SfTimePickerComponent } from '../../../shared/sf/sf-time-picker/sf-time-picker';
import { FormFieldComponent } from '../../../shared/ui/form-field/form-field';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { BOARD_ITEMS, SHOWCASE_PEOPLE, WIZARD_STEPS } from '../fixtures';

@Component({
  selector: 'app-showcase-intake-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    FormFieldComponent,
    SfSplitterComponent,
    SfListBoxComponent,
    SfStepperComponent,
    SfAutoCompleteComponent,
    SfComboBoxComponent,
    SfDropdownTreeComponent,
    SfMultiColumnComboBoxComponent,
    SfDateRangePickerComponent,
    SfDateTimePickerComponent,
    SfTimePickerComponent,
    SfFileUploadComponent,
    SfRatingComponent,
    SfSignatureComponent,
    SfOtpInputComponent,
    SfProgressButtonComponent,
  ],
  template: `
    <app-section-card title="รับเรื่อง" subtitle="รายการด้านซ้าย ขั้นตอนยืนยันด้านขวา" badge="แบบร่าง" badgeTone="info">
      <app-sf-splitter height="420px" masterSize="34%" masterMin="200px">
        <div master>
          <p class="master-label">คำขอที่เปิดอยู่</p>
          <app-sf-list-box
            [data]="boardRows"
            [fields]="boardFields"
            [value]="boardValue()"
            selection="Single"
            [height]="260"
            (valueChange)="pickBoard($event)"
          />
        </div>
        <div detail>
          <app-sf-stepper [steps]="steps" [activeStep]="step()" (activeStepChange)="onStep($event)" />
          @if (active(); as item) {
            <p class="fine">{{ item.title }} · {{ item.owner }} — {{ item.note }}</p>
            <div class="wizard">
              @switch (step()) {
                @case (0) {
                  <div class="fields">
                    <app-form-field label="ผู้ส่ง">
                      <app-sf-autocomplete
                        [data]="people"
                        [value]="personId()"
                        placeholder="ค้นหาชื่อ"
                        [showPopupButton]="true"
                        (valueChange)="personId.set($event)"
                      />
                    </app-form-field>
                    <app-form-field label="ประเภทงาน" hint="พิมพ์เพิ่มได้ถ้าไม่มีในรายการ">
                      <app-sf-combobox
                        [data]="kinds"
                        [value]="kindId()"
                        placeholder="ประเภทงาน"
                        [allowFiltering]="true"
                        [allowCustom]="true"
                        (valueChange)="kindId.set($event)"
                      />
                    </app-form-field>
                    <app-form-field label="หน่วยงาน">
                      <app-sf-dropdown-tree
                        [data]="units"
                        [fields]="unitFields"
                        [value]="unitIds()"
                        placeholder="เลือกหน่วยงาน"
                        [allowFiltering]="true"
                        [showClearButton]="true"
                        [treeSettings]="treeSettings"
                        (valueChange)="unitIds.set($event)"
                      />
                    </app-form-field>
                    <app-form-field label="สำนักงาน">
                      <app-sf-multicolumn-combobox
                        [data]="offices"
                        [columns]="officeColumns"
                        [fields]="officeFields"
                        [value]="officeCode()"
                        placeholder="เลือกสำนักงาน"
                        [allowFiltering]="true"
                        [gridSettings]="officeGrid"
                        (valueChange)="officeCode.set($event)"
                      />
                    </app-form-field>
                  </div>
                }
                @case (1) {
                  <div class="fields">
                    <app-form-field class="span-2" label="ช่วงดำเนินการ">
                      <app-sf-date-range-picker
                        [start]="rangeStart()"
                        [end]="rangeEnd()"
                        placeholder="เลือกช่วงวัน"
                        [presetLabels]="rangeLabels"
                        (startChange)="rangeStart.set($event)"
                        (endChange)="rangeEnd.set($event)"
                      />
                    </app-form-field>
                    <app-form-field label="วันเวลานัด">
                      <app-sf-date-time-picker
                        [value]="appointment()"
                        placeholder="เลือกวันและเวลา"
                        (valueChange)="appointment.set($event)"
                      />
                    </app-form-field>
                    <app-form-field label="เวลาเริ่ม">
                      <app-sf-time-picker
                        [value]="startTime()"
                        [step]="30"
                        placeholder="เลือกเวลา"
                        (valueChange)="startTime.set($event)"
                      />
                    </app-form-field>
                  </div>
                }
                @case (2) {
                  <div class="fields">
                    <app-form-field class="span-2" label="เอกสารแนบ" hint="อัปโหลดจำลอง ไม่ส่งออกจากเครื่อง">
                      <app-sf-file-upload
                        [mock]="true"
                        [autoUpload]="false"
                        [multiple]="false"
                        allowedExtensions=".pdf,.jpg,.png"
                        (uploaded)="fileName.set($event)"
                      />
                    </app-form-field>
                    @if (fileName()) {
                      <p class="fine span-2">แนบแล้ว: {{ fileName() }}</p>
                    }
                    <app-form-field label="ความครบถ้วน">
                      <app-sf-rating [value]="rating()" [allowReset]="true" (valueChange)="rating.set($event)" />
                    </app-form-field>
                    <app-form-field label="รหัสยืนยัน" hint="6 หลัก">
                      <app-sf-otp-input [value]="otp()" [length]="6" (valueChange)="otp.set($event)" />
                    </app-form-field>
                    <app-form-field class="span-2" label="ลายเซ็นผู้ส่ง">
                      <app-sf-signature #pad />
                      <div class="sig-actions">
                        <button type="button" class="e-btn e-outline" (click)="clearSignature()">ล้างลายเซ็น</button>
                      </div>
                    </app-form-field>
                  </div>
                }
              }
              <div class="step-actions">
                <button type="button" class="e-btn e-outline" [disabled]="step() === 0" (click)="onStep(step() - 1)">
                  ย้อนกลับ
                </button>
                @if (step() < steps.length - 1) {
                  <button type="button" class="e-btn e-primary" (click)="onStep(step() + 1)">ถัดไป</button>
                } @else {
                  <app-sf-progress-button
                    content="ยืนยันคำขอ"
                    variant="primary"
                    [enableProgress]="true"
                    [duration]="1400"
                    (end)="onConfirmEnd()"
                  />
                  <button type="button" class="e-btn" (click)="askCancel()">ยกเลิกรายการ</button>
                }
              </div>
              <p class="fine">{{ dialogNote() }}</p>
            </div>
          }
        </div>
      </app-sf-splitter>
    </app-section-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .master-label { margin: 0 0 var(--space-2); font-size: var(--text-sm); font-weight: 600; }
    .fine { margin-top: var(--space-2); }
    .wizard { display: grid; gap: var(--space-3); margin-top: var(--space-3); }
    .fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
    .span-2 { grid-column: 1 / -1; }
    .step-actions, .sig-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .sig-actions { margin-top: var(--space-2); }
    @media (max-width: 900px) {
      .fields { grid-template-columns: 1fr; }
      .span-2 { grid-column: auto; }
    }
  `,
})
export class ShowcaseIntakeScreen {
  private readonly dialogs = inject(SfDialogService);
  private readonly signature = viewChild<SfSignatureComponent>('pad');

  protected readonly steps = WIZARD_STEPS;
  protected readonly step = signal(0);
  protected readonly boardId = signal<string>(BOARD_ITEMS[0].id);
  protected readonly boardValue = computed(() => [this.boardId()]);
  protected readonly boardRows = BOARD_ITEMS.map((item) => ({
    text: `${item.title} · ${item.owner}`,
    value: item.id,
  }));
  protected readonly boardFields = { text: 'text', value: 'value' };
  protected readonly people = SHOWCASE_PEOPLE.map((person) => ({ id: person.id, text: person.name }));
  protected readonly personId = signal('');
  protected readonly kinds = [
    { id: 'scope', text: 'ขอบเขตงาน' },
    { id: 'form', text: 'แบบฟอร์ม' },
    { id: 'report', text: 'รายงาน' },
  ];
  protected readonly kindId = signal('scope');
  protected readonly units = [
    {
      id: 'hq',
      text: 'สำนักงานใหญ่',
      children: [
        { id: 'platform', text: 'แพลตฟอร์ม' },
        { id: 'ops', text: 'ปฏิบัติการ' },
      ],
    },
    {
      id: 'docs',
      text: 'เอกสาร',
      children: [{ id: 'review', text: 'ตรวจทาน' }],
    },
  ];
  protected readonly unitFields = { text: 'text', value: 'id', child: 'children' };
  protected readonly unitIds = signal<string[]>([]);
  protected readonly treeSettings = { expandOn: 'Click' as const };
  protected readonly offices = [
    { code: 'BK-01', name: 'กรุงเทพ', region: 'กลาง' },
    { code: 'CM-02', name: 'เชียงใหม่', region: 'เหนือ' },
    { code: 'KK-03', name: 'ขอนแก่น', region: 'อีสาน' },
    { code: 'SK-04', name: 'สงขลา', region: 'ใต้' },
  ];
  protected readonly officeColumns: SfMultiColumn[] = [
    { field: 'code', header: 'รหัส', width: 80 },
    { field: 'name', header: 'ชื่อ', width: 120 },
    { field: 'region', header: 'ภาค', width: 80 },
  ];
  protected readonly officeFields = { text: 'name', value: 'code' };
  protected readonly officeGrid = { enableAltRow: true, gridLines: 'Horizontal' as const };
  protected readonly officeCode = signal('BK-01');
  protected readonly rangeStart = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly rangeEnd = signal<Date | null>(new Date(2026, 11, 18));
  protected readonly rangeLabels: SfDateRangePresetLabels = {
    week: 'สัปดาห์นี้',
    month: 'เดือนนี้',
    quarter: 'ไตรมาสนี้',
  };
  protected readonly appointment = signal<Date | null>(new Date(2026, 11, 12, 9, 30));
  protected readonly startTime = signal<Date | null>(new Date(2026, 11, 11, 9, 0));
  protected readonly fileName = signal('');
  protected readonly rating = signal(0);
  protected readonly otp = signal('');
  protected readonly dialogNote = signal('ยังไม่เรียกหน้าต่างยืนยัน');

  protected active() {
    return BOARD_ITEMS.find((item) => item.id === this.boardId()) ?? BOARD_ITEMS[0];
  }

  protected pickBoard(ids: string[]): void {
    const id = ids[0];
    if (!id || id === this.boardId()) return;
    this.boardId.set(id);
    this.step.set(0);
  }

  protected onStep(step: number): void {
    if (step < 0 || step >= this.steps.length) return;
    this.step.set(step);
  }

  protected clearSignature(): void {
    this.signature()?.clear();
  }

  protected onConfirmEnd(): void {
    const item = this.active();
    void this.dialogs.alert(`รับเรื่อง «${item.title}» แล้ว`).then(() => {
      this.dialogNote.set('ปิดการแจ้งเตือนแล้ว');
    });
  }

  protected askCancel(): void {
    const item = this.active();
    void this.dialogs.confirm(`ยกเลิก «${item.title}» หรือไม่`).then((ok) => {
      this.dialogNote.set(ok ? 'ยืนยันให้ยกเลิก' : 'ยังไม่ยกเลิก');
    });
  }
}
