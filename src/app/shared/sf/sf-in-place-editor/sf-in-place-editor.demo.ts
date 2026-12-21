import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type InPlaceEditorModel, type InputType } from '@syncfusion/ej2-angular-inplace-editor';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogPick, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_INPLACE_MULTISELECT_PROVIDERS,
  SF_INPLACE_RTE_PROVIDERS,
  SfInPlaceEditorComponent,
  type SfInPlaceValue,
} from './sf-in-place-editor';

const STATUSES = [
  { id: 'draft', text: 'ร่าง' },
  { id: 'active', text: 'กำลังทำ' },
  { id: 'done', text: 'เสร็จ' },
];

const TYPE_LABEL: Record<string, string> = {
  Text: 'ข้อความ',
  Numeric: 'ตัวเลข',
  Date: 'วันที่',
  DropDownList: 'รายการ',
  MultiSelect: 'หลายรายการ',
  RTE: 'ข้อความจัดรูปแบบ',
};

/**
 * Registry toggles this demo reads:
 * mode (option mode), editableOn (option editableOn), type (option type),
 * actionOnBlur (option actionOnBlur), validation (no option key).
 */
@Component({
  selector: 'app-catalog-in-place-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfInPlaceEditorComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_INPLACE_MULTISELECT_PROVIDERS, ...SF_INPLACE_RTE_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <p class="fine">{{ typeLabel() }} — คลิกค่าแล้วยืนยันหรือยกเลิก</p>
        @for (key of [editorKey()]; track key) {
          <app-sf-in-place-editor
            [value]="value()"
            [options]="options()"
            (valueChange)="onValue($event)"
            (saved)="onSaved($event)"
            (cancelled)="onCancelled()"
          />
        }
        <p class="fine">ค่า: {{ shown() }}</p>
        <p class="fine">{{ status() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="อินไลน์ · ข้อความ">
        <app-sf-in-place-editor
          value="ขอบเขตรอบนี้"
          mode="Inline"
          editableOn="Click"
          type="Text"
          name="InlineNote"
          emptyText="ว่าง"
          [model]="inlineModel"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ป๊อปอัป · รายการ">
        <app-sf-in-place-editor
          value="active"
          mode="Popup"
          editableOn="Click"
          type="DropDownList"
          name="PopupStatus"
          emptyText="ว่าง"
          [model]="statusModel"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine {
      margin: var(--space-2) 0;
    }
  `,
})
export class InPlaceEditorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, {
    optional: true,
  }) as SfCatalogToggleSource | null;
  private readonly edited = signal<{ type: string; value: SfInPlaceValue } | null>(null);
  protected readonly status = signal('ยังไม่บันทึก');
  protected readonly inlineModel: InPlaceEditorModel['model'] = { placeholder: 'พิมพ์แล้วกดบันทึก' };
  protected readonly statusModel: InPlaceEditorModel['model'] = {
    dataSource: STATUSES,
    fields: { text: 'text', value: 'id' },
  };

  protected readonly editorType = computed(
    () => catalogPick(this.ctx, 'type', 'Text') as InputType,
  );
  protected readonly editorKey = computed(() =>
    [
      this.editorType(),
      catalogPick(this.ctx, 'mode', 'Popup'),
      catalogPick(this.ctx, 'editableOn', 'Click'),
      catalogPick(this.ctx, 'actionOnBlur', 'Submit'),
      catalogOn(this.ctx, 'validation', true) ? 'rules' : 'open',
    ].join('|'),
  );
  protected readonly typeLabel = computed(() => TYPE_LABEL[this.editorType()] ?? this.editorType());
  protected readonly value = computed(() => {
    const type = this.editorType();
    const edited = this.edited();
    return edited?.type === type ? edited.value : valueFor(type);
  });
  protected readonly options = computed<Partial<InPlaceEditorModel>>(() => {
    const type = this.editorType();
    const validate = catalogOn(this.ctx, 'validation', true) && type === 'Text';
    return {
      mode: catalogPick(this.ctx, 'mode', 'Popup') as InPlaceEditorModel['mode'],
      editableOn: catalogPick(this.ctx, 'editableOn', 'Click') as InPlaceEditorModel['editableOn'],
      actionOnBlur: catalogPick(
        this.ctx,
        'actionOnBlur',
        'Submit',
      ) as InPlaceEditorModel['actionOnBlur'],
      type,
      name: nameFor(type),
      emptyText: 'ว่าง',
      model: modelFor(type),
      validationRules: validate ? { Note: { required: [true, 'กรอกข้อความ'] } } : undefined,
    };
  });
  protected readonly shown = computed(() => showValue(this.value()));

  protected onValue(value: SfInPlaceValue): void {
    this.edited.set({ type: this.editorType(), value });
  }

  protected onSaved(value: SfInPlaceValue): void {
    this.edited.set({ type: this.editorType(), value });
    this.status.set('บันทึกแล้ว');
  }

  protected onCancelled(): void {
    this.status.set('ยกเลิก');
  }
}

function nameFor(type: InputType): string {
  switch (type) {
    case 'Numeric':
      return 'Qty';
    case 'Date':
    case 'DateTime':
      return 'When';
    case 'DropDownList':
      return 'Status';
    case 'MultiSelect':
      return 'Tags';
    case 'RTE':
      return 'Body';
    default:
      return 'Note';
  }
}

function valueFor(type: InputType): SfInPlaceValue {
  switch (type) {
    case 'Numeric':
      return 12;
    case 'Date':
    case 'DateTime':
      return new Date(2026, 11, 11);
    case 'DropDownList':
      return 'draft';
    case 'MultiSelect':
      return ['draft', 'active'];
    case 'RTE':
      return '<p>บันทึกสั้น ๆ</p>';
    default:
      return 'ขอบเขตรอบนี้';
  }
}

function modelFor(type: InputType): InPlaceEditorModel['model'] {
  switch (type) {
    case 'Numeric':
      return { format: 'n0', min: 0, max: 999 };
    case 'Date':
      return { format: 'dd/MM/yyyy' };
    case 'DateTime':
      return { format: 'dd/MM/yyyy HH:mm' };
    case 'DropDownList':
      return { dataSource: STATUSES, fields: { text: 'text', value: 'id' } };
    case 'MultiSelect':
      return { dataSource: STATUSES, fields: { text: 'text', value: 'id' }, mode: 'Box' };
    case 'RTE':
      return {
        height: 160,
        toolbarSettings: {
          items: ['Bold', 'Italic', 'Underline', '|', 'OrderedList', 'UnorderedList'],
        },
      };
    default:
      return { placeholder: 'พิมพ์แล้วกดบันทึก' };
  }
}

function showValue(value: SfInPlaceValue): string {
  if (value == null || value === '') return 'ว่าง';
  if (value instanceof Date) return value.toLocaleDateString('th-TH');
  if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
  return String(value);
}
