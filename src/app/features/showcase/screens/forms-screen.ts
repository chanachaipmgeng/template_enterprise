import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { thaiNationalIdError, thaiPhoneError } from '../../../core/thai-validators';
import { type MenuEventArgs } from '@syncfusion/ej2-angular-splitbuttons';
import { SfAiMockService } from '../../../shared/sf/sf-ai-mock/sf-ai-mock';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfCheckboxComponent } from '../../../shared/sf/sf-checkbox/sf-checkbox';
import { SfColorPickerComponent } from '../../../shared/sf/sf-color-picker/sf-color-picker';
import { SfDatepickerComponent } from '../../../shared/sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import { SF_FORM_BUILDER_GAP } from '../../../shared/sf/sf-form-builder/sf-form-builder';
import { SF_FORM_RENDERER_GAP } from '../../../shared/sf/sf-form-renderer/sf-form-renderer';
import { SfFormValidatorComponent, type SfFormRules } from '../../../shared/sf/sf-form-validator/sf-form-validator';
import { SfInputMaskComponent } from '../../../shared/sf/sf-input-mask/sf-input-mask';
import { type SfMenuItem } from '../../../shared/sf/sf-dropdown-menu/sf-dropdown-menu';
import { SfMultiSelectComponent } from '../../../shared/sf/sf-multiselect/sf-multiselect';
import { SfNumberComponent } from '../../../shared/sf/sf-number/sf-number';
import { SfRadioGroupComponent, SfRadioItem } from '../../../shared/sf/sf-radio/sf-radio';
import { SfSliderComponent } from '../../../shared/sf/sf-slider/sf-slider';
import { SfSmartPasteComponent, SfSmartPasteField } from '../../../shared/sf/sf-smart-paste/sf-smart-paste';
import { SfSmartTextAreaComponent } from '../../../shared/sf/sf-smart-textarea/sf-smart-textarea';
import { SfSpeechToTextComponent, SfSpeechTranscript } from '../../../shared/sf/sf-speech-to-text/sf-speech-to-text';
import { SfSplitButtonComponent } from '../../../shared/sf/sf-split-button/sf-split-button';
import { SfSwitchComponent } from '../../../shared/sf/sf-switch/sf-switch';
import { SfTextAreaComponent, SfTextAreaOptions } from '../../../shared/sf/sf-textarea/sf-textarea';
import { SfTextboxComponent, SfTextboxOptions } from '../../../shared/sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../../shared/ui/form-field/form-field';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { GRID_ROWS, SAMPLE_ISO, SHOWCASE_PEOPLE } from '../fixtures';

const RULES: SfFormRules = {
  title: { required: [true, 'กรอกหัวข้อคำขอ'], minLength: [2, 'หัวข้ออย่างน้อย 2 ตัวอักษร'] },
  detail: { required: [true, 'กรอกรายละเอียดคำขอ'] },
};

const CLIPBOARD = 'ชื่อ: มาลา ศรีสุข\nอีเมล: mala@example.com\nโทร: 0812345678';

@Component({
  selector: 'app-showcase-forms-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    FormFieldComponent,
    SfFormValidatorComponent,
    SfTextboxComponent,
    SfTextAreaComponent,
    SfSmartTextAreaComponent,
    SfInputMaskComponent,
    SfNumberComponent,
    SfRadioGroupComponent,
    SfCheckboxComponent,
    SfSwitchComponent,
    SfDropdownComponent,
    SfMultiSelectComponent,
    SfDatepickerComponent,
    SfSliderComponent,
    SfColorPickerComponent,
    SfSpeechToTextComponent,
    SfSmartPasteComponent,
    SfButtonComponent,
    SfSplitButtonComponent,
    FormField,
    FormRoot,
  ],
  template: `
    <div class="page">
      <app-sf-form-validator #requestForm [rules]="rules" (submitValid)="onChecked($event)">
        <app-section-card
          title="ข้อมูลคำขอ"
          subtitle="หัวข้อ ผู้รับผิดชอบ และรายละเอียดของคำขอหนึ่งใบ"
          badge="แบบร่าง"
          badgeTone="secondary"
        >
          <div class="ui-grid-2">
            <app-form-field class="span-2" label="หัวข้อ" hint="อย่างน้อย 2 ตัวอักษร">
              <app-sf-textbox
                [value]="title()"
                [placeholder]="titleHint"
                [showClearButton]="true"
                [options]="titleOptions"
                (valueChange)="title.set($event)"
              />
            </app-form-field>
            <app-form-field label="ผู้รับผิดชอบ">
              <app-sf-dropdown
                [data]="owners"
                [value]="ownerId()"
                placeholder="เลือกผู้รับผิดชอบ"
                [showClearButton]="true"
                (valueChange)="ownerId.set($event)"
              />
            </app-form-field>
            <app-form-field label="โทรศัพท์" hint="รูปแบบ 0xx-xxx-xxxx" [error]="phoneError()">
              <app-sf-input-mask
                preset="thaiPhone"
                [value]="phone()"
                placeholder="โทรศัพท์"
                (valueChange)="phone.set($event)"
                (blur)="phoneTouched.set(true)"
              />
            </app-form-field>
            <app-form-field label="เลขบัตรประชาชน" hint="13 หลัก พร้อมหลักตรวจสอบ" [error]="nationalIdError()">
              <app-sf-input-mask
                preset="thaiId"
                [value]="nationalId()"
                placeholder="เลขบัตรประชาชน"
                (valueChange)="nationalId.set($event)"
                (blur)="idTouched.set(true)"
              />
            </app-form-field>
            <app-form-field label="จำนวนผู้เกี่ยวข้อง" [hint]="'คน ' + headcount()">
              <app-sf-number
                preset="int"
                [value]="headcount()"
                [min]="1"
                [max]="30"
                (valueChange)="headcount.set($event)"
              />
            </app-form-field>
            <app-form-field label="ทีมที่เกี่ยวข้อง" hint="เลือกได้มากกว่าหนึ่งทีม">
              <app-sf-multiselect
                [items]="teams"
                [value]="teamsPicked()"
                placeholder="เลือกทีม"
                (valueChange)="teamsPicked.set($event)"
              />
            </app-form-field>
            <div class="span-2">
              <p class="choice-label">ความเร่งด่วน</p>
              <app-sf-radio-group
                [items]="urgencyItems"
                [value]="urgency()"
                name="urgency"
                orientation="horizontal"
                (valueChange)="urgency.set($event)"
              />
            </div>
            <div class="checks span-2">
              <app-sf-checkbox
                label="แจ้งเตือนเมื่อสถานะเปลี่ยน"
                [checked]="notify()"
                (checkedChange)="notify.set($event)"
              />
              <span class="switch-line">
                <app-sf-switch [checked]="shared()" (checkedChange)="shared.set($event)" />
                <span>เผยแพร่ในทีม</span>
              </span>
            </div>
            <app-form-field class="span-2" label="รายละเอียด" hint="อธิบายสิ่งที่ต้องการ">
              <app-sf-textarea
                [value]="detail()"
                placeholder="รายละเอียดคำขอ"
                [rows]="3"
                [maxLength]="240"
                [options]="detailOptions"
                (valueChange)="detail.set($event)"
              />
            </app-form-field>
            <app-form-field
              class="span-2"
              label="สรุปสำหรับผู้ตรวจ"
              hint="พิมพ์คำว่า สรุปรายงาน แล้วกด Tab เพื่อรับข้อความเสนอ"
            >
              <app-sf-smart-textarea
                [value]="summary()"
                [userRole]="suggestRole"
                [userPhrases]="suggestPhrases"
                [aiSuggestionHandler]="suggestHandler"
                placeholder="สรุปสั้น ๆ"
                [rows]="3"
                (valueChange)="summary.set($event)"
              />
            </app-form-field>
          </div>
        </app-section-card>

        <app-section-card title="กำหนดการและป้าย" subtitle="วันครบกำหนด สีป้าย และโน้ตจากเสียง">
          <div class="ui-grid-2">
            <app-form-field label="วันครบกำหนด">
              <app-sf-datepicker [value]="due()" placeholder="เลือกวัน" (valueChange)="due.set($event)" />
            </app-form-field>
            <app-form-field label="สีป้าย" [hint]="labelColor()">
              <app-sf-color-picker [value]="labelColor()" (valueChange)="labelColor.set($event)" />
            </app-form-field>
            <app-form-field class="span-2" label="ระดับความสำคัญ" [hint]="priority() + ' จาก 100'">
              <app-sf-slider
                [value]="priority()"
                [min]="0"
                [max]="100"
                [step]="5"
                [tooltip]="true"
                (valueChange)="onPriority($event)"
              />
            </app-form-field>
            <div class="voice span-2">
              <app-sf-speech-to-text
                lang="th-TH"
                [interim]="true"
                (listeningChange)="listening.set($event)"
                (transcriptChange)="onSpeech($event)"
              >
                เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ
              </app-sf-speech-to-text>
              <p class="fine">
                {{ listening() ? 'กำลังฟัง' : 'กดเพื่อพูดโน้ต' }}
                · {{ transcript() || 'ยังไม่มีข้อความ' }}
              </p>
            </div>
          </div>
        </app-section-card>
      </app-sf-form-validator>

      <app-section-card title="ส่งคำขอ" subtitle="วางข้อมูลผู้ติดต่อจากบันทึก แล้วตรวจก่อนส่ง">
        <label class="clip">
          <span class="choice-label">ข้อความจากบันทึก</span>
          <textarea id="custom-clipboard" rows="3" [value]="clipboard()" (input)="onClipboard($event)"></textarea>
        </label>
        <app-sf-smart-paste
          [fields]="pasteFields"
          [aiAssistHandler]="pasteHandler"
          content="วางข้อมูลผู้ติดต่อ"
        />
        <div class="actions">
          <app-sf-button content="ส่งคำขอ" variant="primary" [stateMotion]="true" (clicked)="check()" />
          <app-sf-split-button
            content="ตัวเลือกการส่ง"
            variant="outline"
            [items]="sendItems"
            (select)="onSendOption($event)"
          />
        </div>
        <p class="fine">ผลตรวจ: {{ verdict() }}@if (sendNote()) { · {{ sendNote() }} }</p>
        <p class="gap">{{ formBuilderGap }}</p>
        <p class="gap">{{ formRendererGap }}</p>
      </app-section-card>

      <app-section-card title="ประเมิน Signal Forms" subtitle="ฟอร์มสั้นบน Angular 22 ยังไม่ย้ายฟอร์ม Syncfusion ทั้งหน้า">
        <form class="ui-grid-2" [formRoot]="evalForm" (submit)="onEvalSubmit($event)">
          <app-form-field label="ผู้ติดต่อ" hint="ต้องกรอกก่อนส่ง" [required]="true" [error]="evalContactError()" controlId="eval-contact">
            <input id="eval-contact" autocomplete="name" [formField]="evalForm.contact" />
          </app-form-field>
          <app-form-field label="โน้ต" hint="ไม่บังคับ" controlId="eval-note">
            <input id="eval-note" autocomplete="off" [formField]="evalForm.note" />
          </app-form-field>
          <div class="actions span-2">
            <button type="submit" class="eval-submit">ตรวจ Signal Forms</button>
          </div>
        </form>
        <p class="fine">ผลประเมิน: {{ evalVerdict() }}</p>
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .page { display: grid; gap: var(--space-3-5); min-width: 0; }
    .span-2 { grid-column: 1 / -1; }
    .choice-label { margin: 0; font-size: var(--text-sm); font-weight: 600; }
    .checks { display: flex; flex-wrap: wrap; gap: var(--space-4) var(--space-6); align-items: center; }
    .switch-line { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }
    .voice { display: flex; flex-wrap: wrap; gap: var(--space-2-5); align-items: center; }
    .clip { display: flex; flex-direction: column; gap: var(--space-1-5); max-width: 480px; margin-bottom: var(--space-3); }
    .clip textarea {
      width: 100%;
      box-sizing: border-box;
      font: inherit;
      color: var(--ink);
      background: var(--surface);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      padding: var(--space-2) var(--space-2-5);
    }
    .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-top: var(--space-3); }
    .fine { margin-top: var(--space-2-5); }
    .gap { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); line-height: 1.45; }
    input[id^='eval-'] {
      width: 100%;
      box-sizing: border-box;
      min-height: 40px;
      padding: var(--space-2) var(--space-2-5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      font: inherit;
    }
    .eval-submit {
      min-height: 40px;
      padding: var(--space-2) var(--space-3-5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--primary);
      color: var(--on-primary);
      font: inherit;
      cursor: pointer;
    }
    @media (max-width: 800px) {
      .span-2 { grid-column: auto; }
    }
  `,
})
export class ShowcaseFormsScreen {
  private readonly ai = inject(SfAiMockService);
  private readonly requestForm = viewChild<SfFormValidatorComponent>('requestForm');

  protected readonly title = signal('');
  protected readonly detail = signal('');
  protected readonly summary = signal('');
  protected readonly phone = signal('');
  protected readonly nationalId = signal('');
  protected readonly phoneTouched = signal(false);
  protected readonly idTouched = signal(false);
  protected readonly phoneError = computed(() => (this.phoneTouched() ? thaiPhoneError(this.phone()) : ''));
  protected readonly nationalIdError = computed(() => (this.idTouched() ? thaiNationalIdError(this.nationalId()) : ''));
  protected readonly evalModel = signal({ contact: '', note: '' });
  protected readonly evalForm = form(this.evalModel, (path) => {
    required(path.contact, { message: 'กรอกชื่อผู้ติดต่อก่อนตรวจ' });
  });
  protected readonly evalSubmitted = signal(false);
  protected readonly evalVerdict = signal('ยังไม่ส่ง');
  protected readonly evalContactError = computed(() => {
    if (!this.evalSubmitted()) return '';
    return this.evalForm.contact().errors()[0]?.message ?? '';
  });
  protected readonly ownerId = signal(SHOWCASE_PEOPLE[0]!.id);
  protected readonly headcount = signal(1);
  protected readonly teamsPicked = signal<string[]>([SHOWCASE_PEOPLE[0]!.team]);
  protected readonly urgency = signal('normal');
  protected readonly notify = signal(true);
  protected readonly shared = signal(false);
  protected readonly due = signal<Date | null>(new Date(SAMPLE_ISO));
  protected readonly priority = signal(35);
  protected readonly labelColor = signal('#0f766e');
  protected readonly listening = signal(false);
  protected readonly transcript = signal('');
  protected readonly clipboard = signal(CLIPBOARD);
  protected readonly verdict = signal('ยังไม่ตรวจ');
  protected readonly sendNote = signal('');

  protected readonly rules = RULES;
  protected readonly titleHint = `เช่น ${GRID_ROWS[0]!.title}`;
  protected readonly titleOptions: SfTextboxOptions = { htmlAttributes: { name: 'title', autocomplete: 'off' } };
  protected readonly detailOptions: SfTextAreaOptions = { htmlAttributes: { name: 'detail' } };
  protected readonly owners = SHOWCASE_PEOPLE.map((person) => ({ id: person.id, text: person.name }));
  protected readonly teams = [...new Set(SHOWCASE_PEOPLE.map((person) => person.team))].map((team) => ({
    text: team,
    value: team,
  }));
  protected readonly urgencyItems: readonly SfRadioItem[] = [
    { value: 'normal', label: 'ปกติ' },
    { value: 'soon', label: 'ด่วน' },
    { value: 'now', label: 'ด่วนมาก' },
  ];
  protected readonly suggestRole = 'เจ้าหน้าที่รับคำขอภายใน';
  protected readonly suggestPhrases = ['ตามรายการที่บันทึกไว้', 'ประจำสัปดาห์ฉบับนี้'];
  protected readonly suggestHandler = this.ai.smartSuggestHandler;
  protected readonly pasteHandler = this.ai.smartPasteHandler;
  protected readonly pasteFields: readonly SfSmartPasteField[] = [
    { name: 'name', label: 'ชื่อผู้ติดต่อ', description: 'ชื่อ' },
    { name: 'email', label: 'อีเมล', description: 'อีเมล', type: 'email' },
    { name: 'phone', label: 'โทร', description: 'โทร', type: 'tel' },
  ];
  protected readonly sendItems: readonly SfMenuItem[] = [
    { id: 'draft', text: 'บันทึกร่าง', iconCss: 'e-icons e-edit' },
    { id: 'forward', text: 'ส่งต่อหัวหน้า', iconCss: 'e-icons e-export' },
    { separator: true },
    { id: 'cancel', text: 'ยกเลิกคำขอ', iconCss: 'e-icons e-trash' },
  ];
  protected readonly formBuilderGap = SF_FORM_BUILDER_GAP;
  protected readonly formRendererGap = SF_FORM_RENDERER_GAP;

  protected onPriority(value: number | number[]): void {
    this.priority.set(typeof value === 'number' ? value : (value[0] ?? 0));
  }

  protected onSpeech(event: SfSpeechTranscript): void {
    this.transcript.set(event.text);
  }

  protected onClipboard(event: Event): void {
    this.clipboard.set((event.target as HTMLTextAreaElement).value);
  }

  protected check(): void {
    const ok = this.requestForm()?.validate() ?? false;
    this.verdict.set(ok ? 'พร้อมส่ง' : 'ยังกรอกไม่ครบ');
  }

  protected onChecked(ok: boolean): void {
    this.verdict.set(ok ? 'พร้อมส่ง' : 'ยังกรอกไม่ครบ');
  }

  protected onSendOption(event: MenuEventArgs): void {
    this.sendNote.set(event.item?.text ?? '');
  }

  protected onEvalSubmit(event: Event): void {
    event.preventDefault();
    this.evalSubmitted.set(true);
    this.evalVerdict.set(this.evalForm().valid() ? 'Signal Forms พร้อมใช้กับฟอร์มสั้น' : 'ยังกรอกไม่ครบ');
  }
}
