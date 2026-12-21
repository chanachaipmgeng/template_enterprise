import { type ConnectorModel, type NodeModel } from '@syncfusion/ej2-angular-diagrams';

export type OrgDept = 'exec' | 'tech' | 'ops' | 'sales' | 'finance' | 'hr';
export type OrgOrientation = 'TopToBottom' | 'BottomToTop' | 'LeftToRight' | 'RightToLeft';
export type OrgAlignment = 'horizontal' | 'vertical-left' | 'vertical-right' | 'alternate';
export type OrgDensity = 'full' | 'compact' | 'minimal';

export interface OrgPerson {
  id: string;
  name: string;
  role: string;
  dept: OrgDept;
  parentId: string | null;
  /** Placed beside the manager instead of under them. */
  assistant?: boolean;
}

export const ORG_DEPTS: Record<OrgDept, { label: string; tone: string }> = {
  exec: { label: 'บริหาร', tone: 'var(--primary-bright)' },
  tech: { label: 'เทคโนโลยี', tone: 'var(--cyan)' },
  ops: { label: 'ปฏิบัติการ', tone: 'var(--teal)' },
  sales: { label: 'ขายและตลาด', tone: 'var(--coral)' },
  finance: { label: 'การเงิน', tone: 'var(--violet)' },
  hr: { label: 'บุคคล', tone: 'var(--amber)' },
};

export const ORG_PEOPLE: readonly OrgPerson[] = [
  { id: 'p1', name: 'วรเดช ศรีสวัสดิ์', role: 'กรรมการผู้จัดการ', dept: 'exec', parentId: null },
  { id: 'p32', name: 'เกศินี รัตนากร', role: 'ผู้ช่วยกรรมการผู้จัดการ', dept: 'exec', parentId: 'p1', assistant: true },

  { id: 'p2', name: 'ปิยะนุช เจริญสุข', role: 'รองกรรมการผู้จัดการ ด้านเทคโนโลยี', dept: 'tech', parentId: 'p1' },
  { id: 'p3', name: 'ธีรพงษ์ อินทรโชติ', role: 'รองกรรมการผู้จัดการ ด้านปฏิบัติการ', dept: 'ops', parentId: 'p1' },
  { id: 'p4', name: 'กัญญาภัค รุ่งเรืองกิจ', role: 'ผู้อำนวยการฝ่ายขายและการตลาด', dept: 'sales', parentId: 'p1' },
  { id: 'p5', name: 'สุรศักดิ์ มณีวงศ์', role: 'ผู้อำนวยการฝ่ายการเงิน', dept: 'finance', parentId: 'p1' },
  { id: 'p6', name: 'ศศิธร พิมพ์ทอง', role: 'ผู้อำนวยการฝ่ายบุคคล', dept: 'hr', parentId: 'p1' },

  { id: 'p7', name: 'นนทพัฒน์ แก้วกล้า', role: 'ผู้จัดการวิศวกรรมซอฟต์แวร์', dept: 'tech', parentId: 'p2' },
  { id: 'p8', name: 'ชลธิชา ปัญญาดี', role: 'ผู้จัดการโครงสร้างพื้นฐาน', dept: 'tech', parentId: 'p2' },
  { id: 'p9', name: 'อนุวัฒน์ คงเจริญ', role: 'ผู้จัดการคุณภาพ', dept: 'tech', parentId: 'p2' },
  { id: 'p10', name: 'วิชัย สายสุวรรณ', role: 'หัวหน้าทีมเว็บ', dept: 'tech', parentId: 'p7' },
  { id: 'p11', name: 'พิมพ์ลดา ทองแท้', role: 'หัวหน้าทีมมือถือ', dept: 'tech', parentId: 'p7' },
  { id: 'p12', name: 'ภูริช ศรีนวล', role: 'วิศวกรอาวุโส', dept: 'tech', parentId: 'p10' },
  { id: 'p13', name: 'กนกวรรณ ใจดี', role: 'วิศวกรซอฟต์แวร์', dept: 'tech', parentId: 'p10' },
  { id: 'p14', name: 'ธนกฤต เพชรรัตน์', role: 'วิศวกรแอปมือถือ', dept: 'tech', parentId: 'p11' },
  { id: 'p15', name: 'สมชาย บุญมา', role: 'วิศวกรระบบ', dept: 'tech', parentId: 'p8' },
  { id: 'p16', name: 'รุ่งทิพย์ ลิมปิชัย', role: 'นักทดสอบซอฟต์แวร์', dept: 'tech', parentId: 'p9' },

  { id: 'p17', name: 'อภิชาติ สุขเกษม', role: 'ผู้จัดการโลจิสติกส์', dept: 'ops', parentId: 'p3' },
  { id: 'p18', name: 'วราภรณ์ ชัยวัฒน์', role: 'ผู้จัดการบริการลูกค้า', dept: 'ops', parentId: 'p3' },
  { id: 'p19', name: 'ณัฐพล รักษาพงษ์', role: 'หัวหน้าคลังสินค้า', dept: 'ops', parentId: 'p17' },
  { id: 'p20', name: 'สุภาวดี เทียนทอง', role: 'เจ้าหน้าที่จัดส่ง', dept: 'ops', parentId: 'p17' },
  { id: 'p21', name: 'ธัญญา วงศ์ใหญ่', role: 'หัวหน้าทีมซัพพอร์ต', dept: 'ops', parentId: 'p18' },
  { id: 'p22', name: 'ปรีชา สมบัติ', role: 'เจ้าหน้าที่ซัพพอร์ต', dept: 'ops', parentId: 'p21' },
  { id: 'p23', name: 'เมธาวี ศรีทอง', role: 'เจ้าหน้าที่ซัพพอร์ต', dept: 'ops', parentId: 'p21' },

  { id: 'p24', name: 'ชัยวัฒน์ ภูมิพัฒน์', role: 'ผู้จัดการขายองค์กร', dept: 'sales', parentId: 'p4' },
  { id: 'p25', name: 'มนัสนันท์ จันทร์เพ็ญ', role: 'ผู้จัดการการตลาดดิจิทัล', dept: 'sales', parentId: 'p4' },
  { id: 'p26', name: 'ภาณุวัฒน์ ทองสุข', role: 'ผู้ประสานงานขาย', dept: 'sales', parentId: 'p24' },
  { id: 'p27', name: 'ลลิตา สุวรรณรัตน์', role: 'นักการตลาด', dept: 'sales', parentId: 'p25' },

  { id: 'p28', name: 'อรอุมา ธนากร', role: 'ผู้จัดการบัญชี', dept: 'finance', parentId: 'p5' },
  { id: 'p29', name: 'ปวีณา มั่นคง', role: 'นักบัญชี', dept: 'finance', parentId: 'p28' },

  { id: 'p30', name: 'กิตติพงศ์ ศรีวิไล', role: 'ผู้จัดการสรรหา', dept: 'hr', parentId: 'p6' },
  { id: 'p31', name: 'นภัสสร อุดมพร', role: 'เจ้าหน้าที่ฝึกอบรม', dept: 'hr', parentId: 'p6' },
];

export const ORG_SIZE: Record<OrgDensity, { width: number; height: number }> = {
  full: { width: 244, height: 76 },
  compact: { width: 196, height: 54 },
  minimal: { width: 160, height: 38 },
};

export const ORG_DENSITIES: readonly { id: OrgDensity; label: string }[] = [
  { id: 'full', label: 'เต็ม' },
  { id: 'compact', label: 'กะทัดรัด' },
  { id: 'minimal', label: 'ชื่ออย่างเดียว' },
];

export const ORG_ORIENTATIONS: readonly { id: OrgOrientation; label: string }[] = [
  { id: 'TopToBottom', label: 'บนลงล่าง' },
  { id: 'LeftToRight', label: 'ซ้ายไปขวา' },
  { id: 'BottomToTop', label: 'ล่างขึ้นบน' },
  { id: 'RightToLeft', label: 'ขวาไปซ้าย' },
];

export const ORG_ALIGNMENTS: readonly { id: OrgAlignment; label: string }[] = [
  { id: 'horizontal', label: 'แนวนอน' },
  { id: 'vertical-left', label: 'ตั้งชิดซ้าย' },
  { id: 'vertical-right', label: 'ตั้งชิดขวา' },
  { id: 'alternate', label: 'สลับข้าง' },
];

/** First letter of a Thai or Latin word, skipping leading vowels that sit before the consonant. */
function firstLetter(word: string): string {
  return word.replace(/^[เแโใไ]+/, '').charAt(0);
}

export function orgInitials(name: string): string {
  const [first = '', second = ''] = name.split(/\s+/).filter(Boolean);
  return `${firstLetter(first)}${firstLetter(second)}`;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

/** Direct reports of a person, assistants included. */
export function orgReports(people: readonly OrgPerson[], id: string): number {
  return people.filter((person) => person.parentId === id).length;
}

function cardHtml(person: OrgPerson, density: OrgDensity, reports: number): string {
  const dept = ORG_DEPTS[person.dept];
  const team = reports ? `<span class="oc-card__count" title="ผู้ใต้บังคับบัญชา">${reports}</span>` : '';
  const role = density === 'full' ? `<small>${escapeHtml(person.role)}</small>` : '';
  const chip = density === 'full' ? `<span class="oc-card__dept">${escapeHtml(dept.label)}</span>` : '';
  const flag = person.assistant ? ' is-assistant' : '';
  return (
    `<div class="oc-card oc-card--${density}${flag}" data-id="${person.id}" ` +
    `data-search="${escapeHtml(`${person.name} ${person.role} ${dept.label}`.toLowerCase())}" style="--tone:${dept.tone}">` +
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
): NodeModel[] {
  const size = ORG_SIZE[density];
  return people.map((person) => {
    const reports = orgReports(people, person.id);
    const node: NodeModel = {
      id: person.id,
      width: size.width,
      height: size.height,
      style: { fill: 'transparent', strokeColor: 'transparent' },
      shape: { type: 'HTML', content: cardHtml(person, density, reports) },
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
