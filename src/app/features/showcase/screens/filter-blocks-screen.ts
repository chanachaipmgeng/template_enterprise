import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FilterPanelAccordionComponent,
  FilterPanelBasicComponent,
  FilterPanelChecksComponent,
  FilterPanelChipsComponent,
  FilterPanelConditionsComponent,
  FilterPanelGroupedComponent,
  FilterPanelSearchComponent,
  FilterPanelTabsComponent,
  filterActiveCount,
  summarizeFilter,
  type FilterConditionField,
  type FilterConditionRules,
  type FilterFieldDef,
  type FilterSection,
  type FilterTabDef,
  type FilterValues,
} from '../../../shared/ui';
import { flattenFields, newCondition } from '../../../shared/ui/filter/filter-model';

interface FilterCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
  /** Fixed height of the stage for sidebars. */
  tall?: boolean;
}

const CASES: readonly FilterCase[] = [
  {
    id: 'basic',
    title: 'ตัวกรองพื้นฐานแบบรายการเลือก',
    description: 'แถบข้างมีรายการเลือกสามช่อง และปุ่มใช้ตัวกรองหนึ่งปุ่มท้ายแผง เหมาะกับหน้ารายการที่กรองไม่กี่เงื่อนไข',
    snippet: `<app-filter-panel-basic [fields]="fields" (applied)="apply($event)" (closed)="close()" />`,
  },
  {
    id: 'conditions',
    title: 'ตัวกรองขั้นสูงแบบตั้งเงื่อนไข',
    description: 'กลุ่ม "ทุกข้อ" และ "ข้อใดข้อหนึ่ง" แต่ละแถวเลือกฟิลด์ เงื่อนไข และค่า เพิ่มหรือลบแถวได้ ปุ่มบันทึกตัวกรองเปิดเมื่อมีแถวที่กรอกครบ และมีปุ่มกลับไปตัวกรองพื้นฐาน',
    snippet: `<app-filter-panel-conditions [fields]="fields" [allRules]="all" (applied)="apply($event)" (saved)="save($event)" (switchBasic)="basic()" />`,
  },
  {
    id: 'grouped',
    title: 'ตัวกรองแบ่งกลุ่มพร้อมปุ่มท้ายแผงที่ค้างอยู่',
    description: 'ช่องกรองจัดเป็นกลุ่มตามหัวข้อ ปุ่มบันทึกเป็นและใช้ตัวกรองค้างอยู่ท้ายแผงขณะเลื่อน ปุ่มยกเลิกที่หัวแผงล้างค่าทั้งหมด ตัวเลขข้างหัวข้อบอกจำนวนช่องที่เลือก',
    snippet: `<app-filter-panel-grouped [groups]="groups" saveLabel="บันทึกเป็น" (applied)="apply($event)" (saved)="save($event)" (discarded)="discard()" />`,
    tall: true,
  },
  {
    id: 'tabs',
    title: 'ตัวกรองแบบแท็บ',
    description: 'แท็บรายละเอียดและแอป แต่ละแท็บมีส่วนที่พับเก็บได้ ตัวเลขข้างแท็บบอกจำนวนช่องที่เลือกในแท็บนั้น ลูกศรซ้ายขวา Home และ End เลื่อนระหว่างแท็บ',
    snippet: `<app-filter-panel-tabs [tabs]="tabs" (applied)="apply($event)" (cleared)="clear()" />`,
    tall: true,
  },
  {
    id: 'checks',
    title: 'ตัวกรองหลายตัวเลือก สวิตช์ และช่วงคะแนน',
    description: 'สวิตช์ ช่องติ๊กหลายข้อ ปุ่มเลือกข้อเดียว และแถบเลื่อนสองปลายสำหรับช่วงคะแนน มีปุ่มล้างและใช้ตัวกรองท้ายแผง',
    snippet: `<app-filter-panel-checks [groups]="groups" (applied)="apply($event)" (cleared)="clear()" />`,
    tall: true,
  },
  {
    id: 'search',
    title: 'ตัวกรองที่มีช่องค้นหา',
    description: 'พิมพ์ในช่องค้นหาเพื่อลดรายการตัวเลือกทุกส่วน ส่วนที่ยังมีผลตรงจะเปิดให้เอง ค่าที่เลือกไว้ไม่หายแม้ถูกซ่อน ปุ่มล้างทั้งหมดอยู่ที่หัวแผง',
    snippet: `<app-filter-panel-search [sections]="sections" searchPlaceholder="ค้นหาตัวเลือก" (applied)="apply($event)" (cleared)="clear()" />`,
    tall: true,
  },
  {
    id: 'chips',
    title: 'ตัวกรองแบบชิปพร้อมจำนวนผลลัพธ์',
    description: 'ชิปเลือกได้หลายข้อ ปุ่มเลือกข้อเดียว สวิตช์ และแถบเลื่อนคะแนนขั้นต่ำ ปุ่มหลักบอกจำนวนผลลัพธ์ก่อนกดใช้ ตัวเลขนี้คำนวณจากฝั่งหน้าที่เรียกใช้',
    snippet: `<app-filter-panel-chips [fields]="fields" [resultCount]="count()" (changed)="recount($event)" (applied)="apply($event)" />`,
    tall: true,
  },
  {
    id: 'accordion',
    title: 'ตัวกรองแบบส่วนที่พับเก็บได้',
    description: 'ทุกส่วนพับเก็บได้ ไม่มีปุ่มท้ายแผง ค่าที่เปลี่ยนส่งออกทันทีผ่าน changed จึงเหมาะกับตัวกรองสดหรือรายการตั้งค่า ปิด multiple เพื่อเปิดทีละส่วน',
    snippet: `<app-filter-panel-accordion [sections]="sections" (changed)="live($event)" />`,
    tall: true,
  },
];

const BASIC_FIELDS: FilterFieldDef[] = [
  { id: 'location', kind: 'select', label: 'สถานที่', placeholder: 'เลือกสถานที่', options: [{ id: 'bkk', label: 'กรุงเทพมหานคร' }, { id: 'cnx', label: 'เชียงใหม่' }, { id: 'hdy', label: 'หาดใหญ่' }] },
  { id: 'dept', kind: 'select', label: 'แผนก', placeholder: 'เลือกแผนก', options: [{ id: 'hr', label: 'ทรัพยากรบุคคล' }, { id: 'it', label: 'เทคโนโลยีสารสนเทศ' }, { id: 'fin', label: 'การเงิน' }] },
  { id: 'role', kind: 'select', label: 'บทบาท', placeholder: 'เลือกบทบาท', options: [{ id: 'admin', label: 'ผู้ดูแลระบบ' }, { id: 'editor', label: 'ผู้แก้ไข' }, { id: 'viewer', label: 'ผู้ดู' }] },
];

const COND_FIELDS: FilterConditionField[] = [
  { id: 'status', label: 'สถานะ', options: [{ id: 'open', label: 'เปิดอยู่' }, { id: 'pending', label: 'รอดำเนินการ' }, { id: 'done', label: 'เสร็จแล้ว' }] },
  { id: 'owner', label: 'ผู้รับผิดชอบ', options: [{ id: 'som', label: 'สมหญิง' }, { id: 'duang', label: 'ดวงใจ' }, { id: 'tep', label: 'สุเทพ' }] },
  { id: 'subject', label: 'หัวข้อ' },
];

const COND_ALL = [newCondition('status', 'is', 'open')];
const COND_ANY = [newCondition('owner', 'is', 'som'), newCondition('subject', 'contains', 'ธีม')];

const GROUPED: FilterSection[] = [
  {
    id: 'class',
    label: 'การจัดประเภท',
    fields: [
      { id: 'category', kind: 'select', label: 'หมวดหมู่', placeholder: 'เลือกหมวดหมู่', options: [{ id: 'bug', label: 'ข้อผิดพลาด' }, { id: 'req', label: 'คำขอ' }, { id: 'q', label: 'คำถาม' }] },
      { id: 'tags', kind: 'tags', label: 'แท็ก', options: [{ id: 'ui', label: 'หน้าจอ' }, { id: 'api', label: 'API' }, { id: 'perf', label: 'ประสิทธิภาพ' }] },
      { id: 'priority', kind: 'select', label: 'ความสำคัญ', placeholder: 'เลือกความสำคัญ', options: [{ id: 'low', label: 'ต่ำ' }, { id: 'mid', label: 'กลาง' }, { id: 'high', label: 'สูง' }] },
    ],
  },
  {
    id: 'assign',
    label: 'การมอบหมาย',
    fields: [
      { id: 'agent', kind: 'select', label: 'ผู้ดูแล', placeholder: 'เลือกผู้ดูแล', options: [{ id: 'som', label: 'สมหญิง ศรีสุข' }, { id: 'tep', label: 'สุเทพ ใจกว้าง' }] },
      { id: 'requester', kind: 'select', label: 'ผู้ขอ', placeholder: 'เลือกผู้ขอ', options: [{ id: 'duang', label: 'ดวงใจ คงมั่น' }, { id: 'rat', label: 'รัชนี ลีลา' }] },
    ],
  },
  {
    id: 'time',
    label: 'สถานะและกำหนดเวลา',
    fields: [
      { id: 'status', kind: 'select', label: 'สถานะ', placeholder: 'เลือกสถานะ', options: [{ id: 'open', label: 'เปิดอยู่' }, { id: 'done', label: 'เสร็จแล้ว' }] },
      { id: 'due', kind: 'date', label: 'ต้องตอบภายใน' },
    ],
  },
];

const TAB_DEFS: FilterTabDef[] = [
  {
    id: 'details',
    label: 'รายละเอียด',
    sections: [
      {
        id: 'requester',
        label: 'ข้อมูลผู้ขอ',
        open: true,
        fields: [
          { id: 'dept', kind: 'select', label: 'แผนก', placeholder: 'เลือกแผนก', options: [{ id: 'hr', label: 'ทรัพยากรบุคคล' }, { id: 'it', label: 'เทคโนโลยีสารสนเทศ' }] },
          { id: 'since', kind: 'date', label: 'ส่งตั้งแต่' },
        ],
      },
      {
        id: 'ticket',
        label: 'คุณสมบัติของคำขอ',
        fields: [
          { id: 'priority', kind: 'radio', label: 'ความสำคัญ', options: [{ id: 'low', label: 'ต่ำ' }, { id: 'mid', label: 'กลาง' }, { id: 'high', label: 'สูง' }] },
          { id: 'urgent', kind: 'switch', label: 'ด่วน', description: 'เฉพาะคำขอที่ติดป้ายด่วน' },
        ],
      },
    ],
  },
  {
    id: 'apps',
    label: 'แอป',
    sections: [
      {
        id: 'plugins',
        label: 'ปลั๊กอินที่ติดตั้ง',
        open: true,
        fields: [{ id: 'plugins', kind: 'checks', label: 'ปลั๊กอิน', hideLabel: true, options: [{ id: 'chat', label: 'แชต' }, { id: 'cal', label: 'ปฏิทิน' }, { id: 'rep', label: 'รายงาน' }] }],
      },
    ],
  },
];

const CHECK_GROUPS: FilterSection[] = [
  { id: 'active', label: 'ผู้ใช้ที่ใช้งานอยู่', fields: [{ id: 'activeOnly', kind: 'switch', label: 'เฉพาะผู้ใช้ที่ใช้งานอยู่', hideLabel: true, description: 'แสดงเฉพาะผู้ใช้ที่ใช้งานอยู่' }] },
  {
    id: 'features',
    label: 'ชุดฟีเจอร์',
    fields: [{ id: 'features', kind: 'checks', label: 'ชุดฟีเจอร์', hideLabel: true, options: [{ id: 'pm', label: 'จัดการโครงการ' }, { id: 'crm', label: 'ลูกค้าสัมพันธ์' }, { id: 'an', label: 'วิเคราะห์ข้อมูล' }, { id: 'hr', label: 'เครื่องมือบุคคล' }, { id: 'mk', label: 'การตลาด' }] }],
  },
  {
    id: 'plan',
    label: 'ประเภทการสมัคร',
    fields: [{ id: 'plan', kind: 'radio', label: 'ประเภทการสมัคร', hideLabel: true, options: [{ id: 'free', label: 'ฟรี' }, { id: 'basic', label: 'พื้นฐาน' }, { id: 'pro', label: 'พรีเมียม' }, { id: 'ent', label: 'องค์กร' }] }],
  },
  { id: 'rating', label: 'คะแนนผู้ใช้', fields: [{ id: 'rating', kind: 'range', label: 'ช่วงคะแนน', hideLabel: true, min: 0, max: 5, dual: true }] },
];

const SEARCH_SECTIONS: FilterSection[] = [
  {
    id: 'industry',
    label: 'อุตสาหกรรม',
    open: true,
    fields: [{ id: 'industry', kind: 'checks', label: 'อุตสาหกรรม', hideLabel: true, options: [{ id: 'it', label: 'เทคโนโลยีสารสนเทศ', count: 128 }, { id: 'fin', label: 'การเงินและการธนาคาร', count: 74 }, { id: 'hc', label: 'การแพทย์และสุขภาพ', count: 52 }, { id: 'ret', label: 'ค้าปลีก', count: 96 }, { id: 'mfg', label: 'การผลิต', count: 61 }] }],
  },
  {
    id: 'size',
    label: 'ขนาดบริษัท',
    fields: [{ id: 'size', kind: 'checks', label: 'ขนาดบริษัท', hideLabel: true, options: [{ id: 's', label: '1–50 คน' }, { id: 'm', label: '51–500 คน' }, { id: 'l', label: 'มากกว่า 500 คน' }] }],
  },
  {
    id: 'location',
    label: 'ที่ตั้ง',
    fields: [{ id: 'location', kind: 'checks', label: 'ที่ตั้ง', hideLabel: true, options: [{ id: 'bkk', label: 'กรุงเทพมหานคร' }, { id: 'cnx', label: 'เชียงใหม่' }, { id: 'kkc', label: 'ขอนแก่น' }, { id: 'hdy', label: 'หาดใหญ่' }] }],
  },
  {
    id: 'type',
    label: 'ประเภทบริษัท',
    fields: [{ id: 'type', kind: 'checks', label: 'ประเภทบริษัท', hideLabel: true, options: [{ id: 'pub', label: 'บริษัทมหาชน' }, { id: 'pri', label: 'บริษัทเอกชน' }, { id: 'gov', label: 'หน่วยงานรัฐ' }, { id: 'ngo', label: 'องค์กรไม่แสวงหากำไร' }] }],
  },
];

const JOB_FIELDS: FilterFieldDef[] = [
  { id: 'mode', kind: 'tags', label: 'ลักษณะงาน', hideLabel: true, options: [{ id: 'remote', label: 'ทำงานระยะไกล' }, { id: 'now', label: 'เริ่มทันที' }, { id: 'full', label: 'เต็มเวลา' }] },
  { id: 'skills', kind: 'tags', label: 'ทักษะที่ต้องมี', options: [{ id: 'react', label: 'React' }, { id: 'ts', label: 'TypeScript' }, { id: 'node', label: 'Node.js' }, { id: 'py', label: 'Python' }, { id: 'aws', label: 'AWS' }] },
  { id: 'level', kind: 'radio', label: 'ระดับประสบการณ์', options: [{ id: 'entry', label: 'ระดับเริ่มต้น' }, { id: 'mid', label: 'ระดับกลาง' }, { id: 'senior', label: 'ระดับอาวุโส' }, { id: 'lead', label: 'ระดับหัวหน้า' }] },
  { id: 'salary', kind: 'radio', label: 'ช่วงเงินเดือน', options: [{ id: 'a', label: 'ไม่เกิน ฿30,000' }, { id: 'b', label: '฿30,000–60,000' }, { id: 'c', label: '฿60,000–100,000' }, { id: 'd', label: 'มากกว่า ฿100,000' }] },
  { id: 'onsite', kind: 'switch', label: 'ที่ตั้ง', description: 'เฉพาะงานระยะไกล' },
  { id: 'rating', kind: 'range', label: 'คะแนนบริษัท', min: 0, max: 5, step: 0.5, unit: '+ ดาว' },
];

const ACCORDION_SECTIONS: FilterSection[] = [
  {
    id: 'start',
    label: 'เริ่มต้นใช้งาน',
    open: true,
    fields: [{ id: 'start', kind: 'checks', label: 'หัวข้อ', hideLabel: true, options: [{ id: 'acc', label: 'สร้างบัญชี' }, { id: 'inv', label: 'เชิญเพื่อนร่วมงาน' }, { id: 'imp', label: 'นำเข้าข้อมูล' }] }],
  },
  {
    id: 'billing',
    label: 'การเรียกเก็บเงิน',
    fields: [
      { id: 'invoice', kind: 'switch', label: 'ใบแจ้งหนี้', description: 'เฉพาะบทความเรื่องใบแจ้งหนี้' },
      { id: 'cycle', kind: 'radio', label: 'รอบการชำระ', options: [{ id: 'm', label: 'รายเดือน' }, { id: 'y', label: 'รายปี' }] },
    ],
  },
  {
    id: 'support',
    label: 'ช่วยเหลือด้านเทคนิค',
    fields: [{ id: 'support', kind: 'checks', label: 'หัวข้อ', hideLabel: true, options: [{ id: 'api', label: 'การเชื่อมต่อ API' }, { id: 'sso', label: 'ล็อกอินครั้งเดียว' }, { id: 'bk', label: 'สำรองข้อมูล' }] }],
  },
];

@Component({
  selector: 'app-showcase-filter-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FilterPanelBasicComponent,
    FilterPanelConditionsComponent,
    FilterPanelGroupedComponent,
    FilterPanelTabsComponent,
    FilterPanelChecksComponent,
    FilterPanelSearchComponent,
    FilterPanelChipsComponent,
    FilterPanelAccordionComponent,
  ],
  template: `
    <div class="ui-stack fb-gallery">
      <p class="ui-lead">
        บล็อกตัวกรองใน <code>shared/ui/filter</code> มี 8 แบบ แถบข้างและกล่องตัวกรองที่ประกอบจากช่องกรองชุดเดียวกัน (รายการเลือก ชิป ช่องติ๊ก ปุ่มเลือก สวิตช์ แถบเลื่อน วันที่ และค้นหา)
        ทุกบล็อกเก็บค่าที่ร่างไว้เองจนกว่าจะกดใช้ตัวกรอง แล้วส่งออกผ่าน <code>applied</code>
      </p>

      @for (c of cases; track c.id) {
        <section class="fb-case" [attr.aria-labelledby]="'fb-' + c.id">
          <div class="fb-meta">
            <h3 class="fb-title" [id]="'fb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="fb-demo" [class.is-tall]="c.tall">
            @defer (on viewport) {
              @if (hidden()[c.id]) {
                <button type="button" class="e-btn e-small e-outline ui-press" (click)="show(c.id)">แสดงอีกครั้ง</button>
              } @else {
                @switch (c.id) {
                  @case ('basic') {
                    <app-filter-panel-basic
                      title="ใช้ตัวกรอง"
                      applyLabel="ใช้"
                      [fields]="basicFields"
                      (applied)="apply(c.id, basicFields, $event)"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('conditions') {
                    <app-filter-panel-conditions
                      title="ตัวกรองขั้นสูง"
                      [fields]="condFields"
                      [allRules]="condAll"
                      [anyRules]="condAny"
                      (applied)="applyRules(c.id, 'ใช้ตัวกรอง', $event)"
                      (saved)="applyRules(c.id, 'บันทึกตัวกรอง', $event)"
                      (switchBasic)="log(c.id, 'กลับไปตัวกรองพื้นฐาน')"
                      (closed)="hide(c.id, 'ปิดกล่อง')"
                    />
                  }
                  @case ('grouped') {
                    <app-filter-panel-grouped
                      title="ใช้ตัวกรอง"
                      [groups]="grouped"
                      (applied)="apply(c.id, groupedFields, $event)"
                      (saved)="apply(c.id, groupedFields, $event, 'บันทึกเป็น')"
                      (discarded)="log(c.id, 'ยกเลิกและล้างค่า')"
                    />
                  }
                  @case ('tabs') {
                    <app-filter-panel-tabs
                      [tabs]="tabDefs"
                      (applied)="apply(c.id, tabFields, $event)"
                      (cleared)="log(c.id, 'ล้างค่า')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('checks') {
                    <app-filter-panel-checks
                      [groups]="checkGroups"
                      (applied)="apply(c.id, checkFields, $event)"
                      (cleared)="log(c.id, 'ล้างค่า')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('search') {
                    <app-filter-panel-search
                      [sections]="searchSections"
                      searchPlaceholder="ค้นหาตัวเลือก"
                      (applied)="apply(c.id, searchFields, $event)"
                      (cleared)="log(c.id, 'ล้างทั้งหมด')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('chips') {
                    <app-filter-panel-chips
                      title="ตัวกรองงาน"
                      subtitle="ปรับรายการงานให้ตรงใจ"
                      applyLabel="ดูงาน"
                      [fields]="jobFields"
                      [resultCount]="jobCount()"
                      (changed)="onJobChange($event)"
                      (applied)="apply(c.id, jobFields, $event)"
                      (cleared)="log(c.id, 'ล้างค่า')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('accordion') {
                    <app-filter-panel-accordion
                      title="ศูนย์ความรู้"
                      [sections]="accordionSections"
                      (changed)="apply(c.id, accordionFields, $event, 'เปลี่ยนค่า')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                }
              }
            } @placeholder {
              <div class="fb-hold"></div>
            }
          </div>

          <p class="fb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="fb-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fb-gallery { --ui-gap: var(--space-6); }
    .fb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .fb-meta { display: grid; gap: var(--space-0-5); }
    .fb-title { margin: 0; font-size: var(--text-lg); }
    .fb-demo { min-width: 0; }
    .fb-demo.is-tall { height: 620px; max-width: 400px; }
    .fb-hold { min-height: 120px; }
    .fb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .fb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .fb-code pre {
      margin: var(--space-2) 0 0;
      padding: var(--space-3);
      overflow-x: auto;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      font-size: var(--text-sm);
    }
  `,
})
export class ShowcaseFilterBlocksScreen {
  protected readonly cases = CASES;
  protected readonly basicFields = BASIC_FIELDS;
  protected readonly condFields = COND_FIELDS;
  protected readonly condAll = COND_ALL;
  protected readonly condAny = COND_ANY;
  protected readonly grouped = GROUPED;
  protected readonly groupedFields = flattenFields(GROUPED);
  protected readonly tabDefs = TAB_DEFS;
  protected readonly tabFields = flattenFields(TAB_DEFS.flatMap((tab) => tab.sections));
  protected readonly checkGroups = CHECK_GROUPS;
  protected readonly checkFields = flattenFields(CHECK_GROUPS);
  protected readonly searchSections = SEARCH_SECTIONS;
  protected readonly searchFields = flattenFields(SEARCH_SECTIONS);
  protected readonly jobFields = JOB_FIELDS;
  protected readonly accordionSections = ACCORDION_SECTIONS;
  protected readonly accordionFields = flattenFields(ACCORDION_SECTIONS);

  protected readonly events = signal<Record<string, string>>({});
  protected readonly hidden = signal<Record<string, boolean>>({});
  /** Pretend result count for the job filter: every field set trims the list. */
  protected readonly jobCount = signal(128);

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }

  protected apply(caseId: string, fields: readonly FilterFieldDef[], values: FilterValues, verb = 'ใช้ตัวกรอง'): void {
    this.log(caseId, `${verb} › ${summarizeFilter(fields, values).join(' · ') || 'ไม่มีตัวกรอง'}`);
  }

  protected applyRules(caseId: string, verb: string, rules: FilterConditionRules): void {
    this.log(caseId, `${verb} › ทุกข้อ ${rules.all.length} แถว · ข้อใดข้อหนึ่ง ${rules.any.length} แถว`);
  }

  protected onJobChange(values: FilterValues): void {
    this.jobCount.set(Math.max(3, 128 - filterActiveCount(this.jobFields, values) * 17));
  }

  /** Closing a block hides it; a button brings it back so the demo can be tried again. */
  protected hide(caseId: string, text: string): void {
    this.log(caseId, text);
    this.hidden.update((current) => ({ ...current, [caseId]: true }));
  }

  protected show(caseId: string): void {
    this.hidden.update((current) => ({ ...current, [caseId]: false }));
  }
}
