import { type ConnectorModel, type NodeModel } from '@syncfusion/ej2-angular-diagrams';
import { escapeHtml } from '../../core/escape';
import type { Locale } from '../../core/i18n';

export type OrgDept = 'exec' | 'product' | 'ops' | 'people' | 'finance';
export type OrgOrientation = 'TopToBottom' | 'BottomToTop' | 'LeftToRight' | 'RightToLeft';
export type OrgAlignment = 'horizontal' | 'vertical-left' | 'vertical-right' | 'alternate';
export type OrgDensity = 'full' | 'compact' | 'minimal';

export interface OrgLabel {
  th: string;
  en: string;
}

export interface OrgUnit {
  id: string;
  parentId: string | null;
  label: OrgLabel;
}

export interface OrgPerson {
  id: string;
  /** Employee code shown on the card and copied from the detail dialog. */
  code: string;
  name: string;
  /** Thai title. Kept as `role` so the contacts search demo can read the roster unchanged. */
  role: string;
  titleEn: string;
  dept: OrgDept;
  unitId: string;
  parentId: string | null;
  /** Placed beside the manager instead of under them. */
  assistant?: boolean;
}

export interface OrgCardCopy {
  titleOf: (person: OrgPerson) => string;
  deptOf: (dept: OrgDept) => string;
  reportsTitle: string;
}

export const ORG_DEPTS: Record<OrgDept, { label: OrgLabel; tone: string }> = {
  exec: { label: { th: 'บริหาร', en: 'Leadership' }, tone: 'var(--primary-bright)' },
  product: { label: { th: 'ผลิตภัณฑ์', en: 'Product' }, tone: 'var(--cyan)' },
  ops: { label: { th: 'ปฏิบัติการ', en: 'Operations' }, tone: 'var(--teal)' },
  people: { label: { th: 'บุคคล', en: 'People' }, tone: 'var(--amber)' },
  finance: { label: { th: 'การเงิน', en: 'Finance' }, tone: 'var(--violet)' },
};

/** Three levels under the organization: office or line, then team. */
export const ORG_UNITS: readonly OrgUnit[] = [
  { id: 'u-org', parentId: null, label: { th: 'องค์กรเชลล์', en: 'Enterprise Shell' } },
  { id: 'u-exec', parentId: 'u-org', label: { th: 'สำนักบริหาร', en: 'Executive office' } },
  { id: 'u-product', parentId: 'u-org', label: { th: 'สายผลิตภัณฑ์', en: 'Product line' } },
  { id: 'u-shell', parentId: 'u-product', label: { th: 'ทีมเชลล์', en: 'Shell team' } },
  { id: 'u-blocks', parentId: 'u-product', label: { th: 'ทีมบล็อกหน้าจอ', en: 'Screen blocks team' } },
  { id: 'u-quality', parentId: 'u-product', label: { th: 'ทีมคุณภาพ', en: 'Quality team' } },
  { id: 'u-ops', parentId: 'u-org', label: { th: 'สายปฏิบัติการ', en: 'Operations line' } },
  { id: 'u-support', parentId: 'u-ops', label: { th: 'ทีมสนับสนุนผู้ใช้', en: 'User support team' } },
  { id: 'u-records', parentId: 'u-ops', label: { th: 'ทีมรายการ', en: 'Records team' } },
  { id: 'u-people', parentId: 'u-org', label: { th: 'สายบุคคล', en: 'People line' } },
  { id: 'u-hire', parentId: 'u-people', label: { th: 'ทีมสรรหา', en: 'Hiring team' } },
  { id: 'u-learn', parentId: 'u-people', label: { th: 'ทีมเรียนรู้', en: 'Learning team' } },
  { id: 'u-finance', parentId: 'u-org', label: { th: 'สายการเงิน', en: 'Finance line' } },
  { id: 'u-account', parentId: 'u-finance', label: { th: 'ทีมบัญชี', en: 'Accounting team' } },
];

export const ORG_PEOPLE: readonly OrgPerson[] = [
  {
    id: 'p1',
    code: 'ES-1001',
    name: 'วรเดช ศรีสวัสดิ์',
    role: 'กรรมการผู้จัดการ',
    titleEn: 'Managing director',
    dept: 'exec',
    unitId: 'u-exec',
    parentId: null,
  },
  {
    id: 'p2',
    code: 'ES-1002',
    name: 'เกศินี รัตนากร',
    role: 'ผู้ช่วยกรรมการผู้จัดการ',
    titleEn: 'Assistant to the managing director',
    dept: 'exec',
    unitId: 'u-exec',
    parentId: 'p1',
    assistant: true,
  },
  {
    id: 'p3',
    code: 'ES-1101',
    name: 'ปิยะนุช เจริญสุข',
    role: 'รองกรรมการผู้จัดการ สายผลิตภัณฑ์',
    titleEn: 'Deputy director, product',
    dept: 'product',
    unitId: 'u-product',
    parentId: 'p1',
  },
  {
    id: 'p4',
    code: 'ES-1201',
    name: 'ธีรพงษ์ อินทรโชติ',
    role: 'รองกรรมการผู้จัดการ สายปฏิบัติการ',
    titleEn: 'Deputy director, operations',
    dept: 'ops',
    unitId: 'u-ops',
    parentId: 'p1',
  },
  {
    id: 'p5',
    code: 'ES-1301',
    name: 'ศศิธร พิมพ์ทอง',
    role: 'ผู้อำนวยการสายบุคคล',
    titleEn: 'People director',
    dept: 'people',
    unitId: 'u-people',
    parentId: 'p1',
  },
  {
    id: 'p6',
    code: 'ES-1401',
    name: 'สุรศักดิ์ มณีวงศ์',
    role: 'ผู้อำนวยการสายการเงิน',
    titleEn: 'Finance director',
    dept: 'finance',
    unitId: 'u-finance',
    parentId: 'p1',
  },
  {
    id: 'p7',
    code: 'ES-1110',
    name: 'นนทพัฒน์ แก้วกล้า',
    role: 'ผู้จัดการทีมเชลล์',
    titleEn: 'Shell team manager',
    dept: 'product',
    unitId: 'u-shell',
    parentId: 'p3',
  },
  {
    id: 'p8',
    code: 'ES-1120',
    name: 'ชลธิชา ปัญญาดี',
    role: 'ผู้จัดการทีมบล็อกหน้าจอ',
    titleEn: 'Screen blocks manager',
    dept: 'product',
    unitId: 'u-blocks',
    parentId: 'p3',
  },
  {
    id: 'p9',
    code: 'ES-1130',
    name: 'อนุวัฒน์ คงเจริญ',
    role: 'ผู้จัดการทีมคุณภาพ',
    titleEn: 'Quality manager',
    dept: 'product',
    unitId: 'u-quality',
    parentId: 'p3',
  },
  {
    id: 'p10',
    code: 'ES-1111',
    name: 'วิชัย สายสุวรรณ',
    role: 'หัวหน้าทีมเชลล์',
    titleEn: 'Shell team lead',
    dept: 'product',
    unitId: 'u-shell',
    parentId: 'p7',
  },
  {
    id: 'p11',
    code: 'ES-1121',
    name: 'พิมพ์ลดา ทองแท้',
    role: 'หัวหน้าทีมบล็อกหน้าจอ',
    titleEn: 'Screen blocks lead',
    dept: 'product',
    unitId: 'u-blocks',
    parentId: 'p8',
  },
  {
    id: 'p12',
    code: 'ES-1112',
    name: 'ภูริช ศรีนวล',
    role: 'วิศวกรเชลล์อาวุโส',
    titleEn: 'Senior shell engineer',
    dept: 'product',
    unitId: 'u-shell',
    parentId: 'p10',
  },
  {
    id: 'p13',
    code: 'ES-1113',
    name: 'กนกวรรณ ใจดี',
    role: 'วิศวกรเชลล์',
    titleEn: 'Shell engineer',
    dept: 'product',
    unitId: 'u-shell',
    parentId: 'p10',
  },
  {
    id: 'p14',
    code: 'ES-1122',
    name: 'ธนกฤต เพชรรัตน์',
    role: 'นักออกแบบบล็อกหน้าจอ',
    titleEn: 'Screen block designer',
    dept: 'product',
    unitId: 'u-blocks',
    parentId: 'p11',
  },
  {
    id: 'p15',
    code: 'ES-1131',
    name: 'รุ่งทิพย์ ลิมปิชัย',
    role: 'นักทดสอบซอฟต์แวร์',
    titleEn: 'Software tester',
    dept: 'product',
    unitId: 'u-quality',
    parentId: 'p9',
  },
  {
    id: 'p16',
    code: 'ES-1210',
    name: 'อภิชาติ สุขเกษม',
    role: 'ผู้จัดการทีมสนับสนุนผู้ใช้',
    titleEn: 'User support manager',
    dept: 'ops',
    unitId: 'u-support',
    parentId: 'p4',
  },
  {
    id: 'p17',
    code: 'ES-1220',
    name: 'วราภรณ์ ชัยวัฒน์',
    role: 'ผู้จัดการทีมรายการ',
    titleEn: 'Records manager',
    dept: 'ops',
    unitId: 'u-records',
    parentId: 'p4',
  },
  {
    id: 'p18',
    code: 'ES-1211',
    name: 'ธัญญา วงศ์ใหญ่',
    role: 'หัวหน้าทีมสนับสนุน',
    titleEn: 'Support team lead',
    dept: 'ops',
    unitId: 'u-support',
    parentId: 'p16',
  },
  {
    id: 'p19',
    code: 'ES-1212',
    name: 'ปรีชา สมบัติ',
    role: 'เจ้าหน้าที่สนับสนุน',
    titleEn: 'Support officer',
    dept: 'ops',
    unitId: 'u-support',
    parentId: 'p18',
  },
  {
    id: 'p20',
    code: 'ES-1221',
    name: 'ณัฐพล รักษาพงษ์',
    role: 'เจ้าหน้าที่รายการ',
    titleEn: 'Records officer',
    dept: 'ops',
    unitId: 'u-records',
    parentId: 'p17',
  },
  {
    id: 'p21',
    code: 'ES-1310',
    name: 'กิตติพงศ์ ศรีวิไล',
    role: 'ผู้จัดการทีมสรรหา',
    titleEn: 'Hiring manager',
    dept: 'people',
    unitId: 'u-hire',
    parentId: 'p5',
  },
  {
    id: 'p22',
    code: 'ES-1320',
    name: 'นภัสสร อุดมพร',
    role: 'เจ้าหน้าที่เรียนรู้',
    titleEn: 'Learning officer',
    dept: 'people',
    unitId: 'u-learn',
    parentId: 'p5',
  },
  {
    id: 'p23',
    code: 'ES-1410',
    name: 'อรอุมา ธนากร',
    role: 'ผู้จัดการทีมบัญชี',
    titleEn: 'Accounting manager',
    dept: 'finance',
    unitId: 'u-account',
    parentId: 'p6',
  },
  {
    id: 'p24',
    code: 'ES-1411',
    name: 'ปวีณา มั่นคง',
    role: 'นักบัญชี',
    titleEn: 'Accountant',
    dept: 'finance',
    unitId: 'u-account',
    parentId: 'p23',
  },
];

const ORG_SIZE: Record<OrgDensity, { width: number; height: number }> = {
  full: { width: 244, height: 76 },
  compact: { width: 196, height: 54 },
  minimal: { width: 160, height: 38 },
};

export const ORG_DENSITIES: readonly OrgDensity[] = ['full', 'compact', 'minimal'];
export const ORG_ORIENTATIONS: readonly OrgOrientation[] = ['TopToBottom', 'LeftToRight', 'BottomToTop', 'RightToLeft'];
export const ORG_ALIGNMENTS: readonly OrgAlignment[] = ['horizontal', 'vertical-left', 'vertical-right', 'alternate'];

export function orgLabel(label: OrgLabel, locale: Locale): string {
  return locale === 'en' ? label.en : label.th;
}

export function orgTitle(person: OrgPerson, locale: Locale): string {
  return locale === 'en' ? person.titleEn : person.role;
}

export function orgDeptLabel(dept: OrgDept, locale: Locale): string {
  return orgLabel(ORG_DEPTS[dept].label, locale);
}

/** First letter of a Thai or Latin word, skipping leading vowels that sit before the consonant. */
function firstLetter(word: string): string {
  return word.replace(/^[เแโใไ]+/, '').charAt(0);
}

export function orgInitials(name: string): string {
  const [first = '', second = ''] = name.split(/\s+/).filter(Boolean);
  return `${firstLetter(first)}${firstLetter(second)}`;
}

/** Direct reports of a person, assistants included. */
export function orgReports(people: readonly OrgPerson[], id: string): number {
  return people.filter((person) => person.parentId === id).length;
}

export function orgUnitById(id: string): OrgUnit | undefined {
  return ORG_UNITS.find((unit) => unit.id === id);
}

/** Path from the organization root down to the person's unit. */
export function orgAffiliation(unitId: string, locale: Locale): string {
  const names: string[] = [];
  let current = orgUnitById(unitId);
  while (current) {
    names.unshift(orgLabel(current.label, locale));
    current = current.parentId ? orgUnitById(current.parentId) : undefined;
  }
  return names.join(' · ');
}

export function orgSearchHaystack(person: OrgPerson, locale: Locale): string {
  return `${person.code} ${person.name} ${orgTitle(person, locale)}`.toLowerCase();
}

function cardHtml(person: OrgPerson, density: OrgDensity, reports: number, copy: OrgCardCopy): string {
  const dept = ORG_DEPTS[person.dept];
  const title = copy.titleOf(person);
  const team = reports ? `<span class="oc-card__count" title="${escapeHtml(copy.reportsTitle)}">${reports}</span>` : '';
  const role = density === 'full' ? `<small>${escapeHtml(title)}</small>` : '';
  const chip = density === 'full' ? `<span class="oc-card__dept">${escapeHtml(copy.deptOf(person.dept))}</span>` : '';
  const flag = person.assistant ? ' is-assistant' : '';
  const search = escapeHtml(`${person.code} ${person.name} ${title}`.toLowerCase());
  return (
    `<div class="oc-card oc-card--${density}${flag}" data-id="${person.id}" data-search="${search}" ` +
    `tabindex="0" role="button" aria-label="${escapeHtml(`${person.code} ${person.name} ${title}`)}" style="--tone:${dept.tone}">` +
    `<span class="oc-card__avatar">${escapeHtml(orgInitials(person.name))}</span>` +
    `<span class="oc-card__text"><strong>${escapeHtml(person.name)}</strong>${role}${chip}</span>${team}</div>`
  );
}

export function buildOrgNodes(
  people: readonly OrgPerson[],
  density: OrgDensity,
  orientation: OrgOrientation,
  expandable: boolean,
  dark: boolean,
  copy: OrgCardCopy,
): NodeModel[] {
  const size = ORG_SIZE[density];
  return people.map((person) => {
    const reports = orgReports(people, person.id);
    const node: NodeModel = {
      id: person.id,
      width: size.width,
      height: size.height,
      style: { fill: 'transparent', strokeColor: 'transparent' },
      shape: { type: 'HTML', content: cardHtml(person, density, reports, copy) },
      addInfo: { person },
      isExpanded: true,
    };
    if (reports) {
      node.expandIcon = orgIcon('Plus', orientation, expandable, dark);
      node.collapseIcon = orgIcon('Minus', orientation, expandable, dark);
    }
    return node;
  });
}

export function buildOrgConnectors(people: readonly OrgPerson[], dark: boolean): ConnectorModel[] {
  return people
    .filter((person) => person.parentId)
    .map((person) => ({
      id: `c-${person.parentId}-${person.id}`,
      sourceID: person.parentId!,
      targetID: person.id,
      type: 'Orthogonal' as const,
      cornerRadius: 10,
      style: { strokeColor: dark ? '#52607a' : '#a3aec2', strokeWidth: 1.6 },
      targetDecorator: { shape: 'None' as const },
    }));
}

const ICON_OFFSET: Record<OrgOrientation, { x: number; y: number }> = {
  TopToBottom: { x: 0.5, y: 1 },
  BottomToTop: { x: 0.5, y: 0 },
  LeftToRight: { x: 1, y: 0.5 },
  RightToLeft: { x: 0, y: 0.5 },
};

export function orgIcon(
  shape: 'Minus' | 'Plus',
  orientation: OrgOrientation,
  expandable: boolean,
  dark: boolean,
): NonNullable<NodeModel['expandIcon']> {
  return {
    shape: expandable ? shape : 'None',
    width: 16,
    height: 16,
    offset: ICON_OFFSET[orientation],
    horizontalAlignment: 'Center',
    verticalAlignment: 'Center',
    fill: dark ? '#1b2440' : '#ffffff',
    borderColor: dark ? '#6382f6' : '#3154cc',
    borderWidth: 1.5,
    cornerRadius: 8,
    iconColor: dark ? '#9db1ff' : '#3154cc',
    padding: { left: 3, right: 3, top: 3, bottom: 3 },
  } as NonNullable<NodeModel['expandIcon']>;
}
