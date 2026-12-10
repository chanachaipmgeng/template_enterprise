import { L10n } from '@syncfusion/ej2-base';

/**
 * Thai strings for Query Builder and FormValidator.
 * `registerThaiCulture` in core/syncfusion-th.ts can spread `SF_FORMS_THAI` into its locale bag.
 * Loading here deep-merges the same keys so these wrappers speak Thai before that file is updated.
 */
export const SF_QUERYBUILDER_TH: { readonly [key: string]: string } = {
  StartsWith: 'ขึ้นต้นด้วย',
  DoesNotStartWith: 'ไม่ขึ้นต้นด้วย',
  EndsWith: 'ลงท้ายด้วย',
  DoesNotEndWith: 'ไม่ลงท้ายด้วย',
  Contains: 'มีคำว่า',
  DoesNotContain: 'ไม่มีคำว่า',
  NotLike: 'ไม่เหมือน',
  Like: 'เหมือน',
  Equal: 'เท่ากับ',
  NotEqual: 'ไม่เท่ากับ',
  LessThan: 'น้อยกว่า',
  LessThanOrEqual: 'น้อยกว่าหรือเท่ากับ',
  GreaterThan: 'มากกว่า',
  GreaterThanOrEqual: 'มากกว่าหรือเท่ากับ',
  Between: 'ระหว่าง',
  NotBetween: 'ไม่อยู่ระหว่าง',
  In: 'อยู่ใน',
  NotIn: 'ไม่อยู่ใน',
  Remove: 'เอาออก',
  SelectField: 'เลือกฟิลด์',
  SelectOperator: 'เลือกตัวดำเนินการ',
  DeleteRule: 'ลบเงื่อนไขนี้',
  DeleteGroup: 'ลบกลุ่ม',
  AddGroup: 'เพิ่มกลุ่ม',
  AddCondition: 'เพิ่มเงื่อนไข',
  Edit: 'แก้ไข',
  ValidationMessage: 'จำเป็นต้องกรอกช่องนี้',
  SummaryViewTitle: 'สรุปเงื่อนไข',
  OtherFields: 'ฟิลด์อื่น',
  AND: 'และ',
  OR: 'หรือ',
  NOT: 'ไม่',
  SelectValue: 'กรอกค่า',
  IsEmpty: 'ว่างเปล่า',
  IsNotEmpty: 'ไม่ว่าง',
  IsNull: 'เป็นค่าว่าง',
  IsNotNull: 'ไม่เป็นค่าว่าง',
  True: 'จริง',
  False: 'เท็จ',
  AddButton: 'เพิ่มกลุ่มหรือเงื่อนไข',
  CloneGroup: 'คัดลอกกลุ่ม',
  LockGroup: 'ล็อกกลุ่ม',
  CloneRule: 'คัดลอกเงื่อนไข',
  LockRule: 'ล็อกเงื่อนไข',
  UnlockRule: 'ปลดล็อกเงื่อนไข',
  UnlockGroup: 'ปลดล็อกกลุ่ม',
};

/** Keys match FormValidator `defaultMessages`. `{0}` and `{1}` are Syncfusion placeholders. */
export const SF_FORM_VALIDATOR_TH: { readonly [key: string]: string } = {
  required: 'จำเป็นต้องกรอกช่องนี้',
  email: 'กรอกอีเมลให้ถูกต้อง',
  url: 'กรอก URL ให้ถูกต้อง',
  date: 'กรอกวันที่ให้ถูกต้อง',
  dateIso: 'กรอกวันที่ในรูปแบบ ISO ให้ถูกต้อง',
  creditcard: 'กรอกหมายเลขบัตรให้ถูกต้อง',
  number: 'กรอกตัวเลขให้ถูกต้อง',
  digits: 'กรอกได้เฉพาะตัวเลข',
  maxLength: 'กรอกได้ไม่เกิน {0} ตัวอักษร',
  minLength: 'กรอกอย่างน้อย {0} ตัวอักษร',
  rangeLength: 'กรอกความยาวระหว่าง {0} ถึง {1} ตัวอักษร',
  range: 'กรอกค่าระหว่าง {0} ถึง {1}',
  max: 'กรอกค่าไม่เกิน {0}',
  min: 'กรอกค่าอย่างน้อย {0}',
  regex: 'กรอกค่าให้ถูกต้อง',
  tel: 'กรอกเบอร์โทรให้ถูกต้อง',
  pattern: 'กรอกให้ตรงรูปแบบที่กำหนด',
  equalTo: 'กรอกให้ตรงกับช่องที่ยืนยัน',
};

export const SF_FORMS_THAI = {
  querybuilder: SF_QUERYBUILDER_TH,
  formValidator: SF_FORM_VALIDATOR_TH,
};

let loaded = false;

export function registerSfFormsThai(): void {
  if (loaded) return;
  loaded = true;
  L10n.load({ th: SF_FORMS_THAI, 'en-US': SF_FORMS_THAI });
}
