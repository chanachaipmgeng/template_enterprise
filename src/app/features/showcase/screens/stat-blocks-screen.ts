import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import type { SfSparklineType } from '../../../shared/sf/sf-sparkline/sf-sparkline';
import {
  StatCardComponent,
  StatGoalComponent,
  StatGridComponent,
  StatSparkComponent,
  changeOf,
  type StatAccent,
  type StatChange,
  type StatChangePlacement,
  type StatIconPosition,
} from '../../../shared/ui';

interface StatItem {
  label: string;
  value: string;
  unit?: string;
  change?: StatChange;
  changeLabel?: string;
  detail?: string;
  icon?: string;
  accent?: StatAccent;
  hint?: string;
  /** Going down is the good direction, for costs and errors. */
  invert?: boolean;
  /** Link shown at the bottom of the card. */
  footer?: string;
  /** Points of the trend line. */
  data?: readonly number[];
  /** Goal figures. */
  current?: number;
  target?: number;
  currentText?: string;
  targetText?: string;
}

interface StatCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
  kind: 'card' | 'spark' | 'goal';
  placement: StatChangePlacement;
  iconPosition: StatIconPosition;
  sparkType?: SfSparklineType;
  items: readonly StatItem[];
}

const CASES: readonly StatCase[] = [
  {
    id: 'compare',
    title: 'ตัวเลขเทียบช่วงก่อน',
    description: 'ชื่อตัวชี้วัด ตัวเลขหลัก และป้ายเปลี่ยนแปลงสีเขียวหรือแดงพร้อมเครื่องหมาย ค่าใช้จ่ายและอัตราคืนสินค้าตั้ง invertTone ให้ลดลงเป็นข่าวดี',
    snippet: `<app-stat-card label="ยอดขายรวม" value="฿1,284,500" [change]="changeOf(1284500, 1141000)" changeLabel="เทียบช่วงก่อน" iconPosition="none" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'none',
    items: [
      { label: 'ยอดขายรวม', value: '฿1,284,500', change: changeOf(1284500, 1141000), changeLabel: 'เทียบช่วงก่อน' },
      { label: 'คำสั่งซื้อ', value: '3,842', change: changeOf(3842, 3510), changeLabel: 'เทียบช่วงก่อน' },
      { label: 'ลูกค้าใหม่', value: '1,126', change: changeOf(1126, 1204), changeLabel: 'เทียบช่วงก่อน' },
      { label: 'อัตราคืนสินค้า', value: '2.4%', change: changeOf(2.4, 3.1), changeLabel: 'เทียบช่วงก่อน', invert: true },
    ],
  },
  {
    id: 'detail',
    title: 'ตัวเลขพร้อมคำอธิบายและสัดส่วน',
    description: 'ชื่อตัวชี้วัดมีปุ่มข้อมูลเปิดคำอธิบายด้วยเมาส์หรือปุ่ม Tab บรรทัดล่างบอกสัดส่วนของยอดรวมทั้งหมด',
    snippet: `<app-stat-card label="ผู้เข้าชม" value="48,210" detail="21.8% ของทั้งหมด: 221,314" hint="ผู้ใช้ที่เข้าเว็บอย่างน้อยหนึ่งครั้ง" iconPosition="none" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'none',
    items: [
      { label: 'ผู้เข้าชม', value: '48,210', detail: '21.8% ของทั้งหมด: 221,314', hint: 'ผู้ใช้ที่เข้าเว็บอย่างน้อยหนึ่งครั้งในช่วงที่เลือก' },
      { label: 'การดูหน้า', value: '163,904', detail: '14.2% ของทั้งหมด: 1,154,300', hint: 'จำนวนครั้งที่หน้าถูกเปิด รวมการเปิดซ้ำ' },
      { label: 'เซสชัน', value: '71,388', detail: '18.6% ของทั้งหมด: 383,800', hint: 'ช่วงเวลาใช้งานต่อเนื่องหนึ่งครั้ง' },
    ],
  },
  {
    id: 'icon-end',
    title: 'ไอคอนชิดขวา',
    description: 'ตัวเลขหลักอยู่ซ้าย ป้ายเปลี่ยนแปลงอยู่ข้างตัวเลข ชิปไอคอนสีของตัวชี้วัดอยู่มุมขวาบน',
    snippet: `<app-stat-card label="รายได้" value="฿825,000" icon="e-icons e-chart" iconPosition="end" accent="teal" [change]="changeOf(825000, 744000)" changeLabel="เทียบสัปดาห์ก่อน" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'end',
    items: [
      { label: 'รายได้', value: '฿825,000', icon: 'e-icons e-chart', accent: 'teal', change: changeOf(825000, 744000), changeLabel: 'เทียบสัปดาห์ก่อน' },
      { label: 'ลูกค้าเป้าหมาย', value: '2,486', icon: 'e-icons e-people', accent: 'violet', change: changeOf(2486, 2301), changeLabel: 'เทียบสัปดาห์ก่อน' },
      { label: 'ใบเสนอราคา', value: '318', icon: 'e-icons e-description', accent: 'amber', change: changeOf(318, 342), changeLabel: 'เทียบสัปดาห์ก่อน' },
    ],
  },
  {
    id: 'action',
    title: 'ตัวเลขสุขภาพพร้อมลิงก์ดูต่อ',
    description: 'ป้ายเปลี่ยนแปลงอยู่มุมขวาบน ตัวเลขมีหน่วยกำกับ ส่วนท้ายการ์ดมีปุ่มลิงก์ไปดูรายละเอียด',
    snippet: `<app-stat-card label="ชีพจร" value="72" unit="ครั้ง/นาที" changePlacement="top" icon="e-icons e-star-filled" accent="coral">\n  <app-sf-button statFooter variant="flat" size="small" content="ดูรายละเอียด" />\n</app-stat-card>`,
    kind: 'card',
    placement: 'top',
    iconPosition: 'start',
    items: [
      { label: 'ชีพจร', value: '72', unit: 'ครั้ง/นาที', icon: 'e-icons e-star-filled', accent: 'coral', change: changeOf(72, 75), invert: true, footer: 'ดูรายละเอียด' },
      { label: 'ก้าวเดิน', value: '8,420', unit: 'ก้าว', icon: 'e-icons e-play', accent: 'teal', change: changeOf(8420, 7390), footer: 'ดูรายละเอียด' },
      { label: 'ชั่วโมงนอน', value: '7.4', unit: 'ชม.', icon: 'e-icons e-clock', accent: 'violet', change: changeOf(7.4, 6.9), footer: 'ดูรายละเอียด' },
    ],
  },
  {
    id: 'spark',
    title: 'ตัวเลขปฏิบัติการพร้อมเส้นแนวโน้ม',
    description: 'เส้นแนวโน้มใต้ตัวเลขใช้สีจากพาเลตธีมและวาดเข้าเมื่อการ์ดเลื่อนเข้าจอ ป้ายเปลี่ยนแปลงอยู่ในบรรทัดเดียวกับคำอธิบาย',
    snippet: `<app-stat-spark label="งานที่ปิดได้" value="1,284" [data]="points" [change]="changeOf(1284, 1190)" changeLabel="ตั้งแต่สัปดาห์ก่อน" accent="teal" />`,
    kind: 'spark',
    placement: 'caption',
    iconPosition: 'none',
    items: [
      { label: 'งานที่ปิดได้', value: '1,284', accent: 'teal', change: changeOf(1284, 1190), changeLabel: 'ตั้งแต่สัปดาห์ก่อน', data: [32, 38, 35, 44, 41, 52, 58, 55, 63] },
      { label: 'เวลาตอบกลับ', value: '14 นาที', accent: 'primary', change: changeOf(14, 17), changeLabel: 'ตั้งแต่สัปดาห์ก่อน', invert: true, data: [22, 20, 21, 18, 19, 16, 15, 15, 14] },
      { label: 'งานค้าง', value: '86', accent: 'amber', change: changeOf(86, 80), changeLabel: 'ตั้งแต่สัปดาห์ก่อน', invert: true, data: [60, 64, 62, 70, 72, 75, 78, 83, 86] },
    ],
  },
  {
    id: 'previous',
    title: 'ตัวเลขเทียบช่วงก่อนแบบเห็นค่าเดิม',
    description: 'บรรทัดล่างแสดงตัวเลขของช่วงก่อนคู่กับเปอร์เซ็นต์ที่เปลี่ยน เหมาะกับสถิติโซเชียลและยอดติดตาม',
    snippet: `<app-stat-card label="ผู้ติดตาม" value="8,420" detail="6,780 เดือนก่อน" [change]="changeOf(8420, 6780)" changePlacement="caption" iconPosition="none" />`,
    kind: 'card',
    placement: 'caption',
    iconPosition: 'none',
    items: [
      { label: 'ผู้ติดตาม', value: '8,420', detail: '6,780 เดือนก่อน', change: changeOf(8420, 6780) },
      { label: 'การมีส่วนร่วม', value: '12.4K', detail: '13.1K เดือนก่อน', change: changeOf(12.4, 13.1) },
      { label: 'การแชร์', value: '934', detail: '902 เดือนก่อน', change: changeOf(934, 902) },
    ],
  },
  {
    id: 'summary',
    title: 'สรุปตลาดพร้อมส่วนต่างเป็นตัวเลข',
    description: 'ป้ายเปลี่ยนแปลงบอกทั้งเปอร์เซ็นต์และส่วนต่างจริงในวงเล็บ ไอคอนอยู่ขวา บรรทัดล่างเป็นรายละเอียดประกอบ',
    snippet: `<app-stat-card label="ดัชนี SET" value="1,452.18" detail="ปริมาณ 48.2M หุ้น" icon="e-icons e-chart" iconPosition="end" [change]="changeOf(1452.18, 1434.5, '17.68')" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'end',
    items: [
      { label: 'ดัชนี SET', value: '1,452.18', detail: 'ปริมาณ 48.2M หุ้น', icon: 'e-icons e-chart', accent: 'primary', change: changeOf(1452.18, 1434.5, '17.68') },
      { label: 'ทองคำ (บาท)', value: '฿41,250', detail: 'ราคาขายออก', icon: 'e-icons e-star-filled', accent: 'amber', change: changeOf(41250, 41800, '550') },
      { label: 'USD/THB', value: '34.82', detail: 'อัตราขายเฉลี่ย', icon: 'e-icons e-export', accent: 'cyan', change: changeOf(34.82, 34.82) },
    ],
  },
  {
    id: 'icon-start',
    title: 'ไอคอนสีนำหน้า',
    description: 'ชิปไอคอนสีซ้ายมือของชื่อตัวชี้วัด ตัวเลขใหญ่และป้ายเปลี่ยนแปลงอยู่ด้านล่าง',
    snippet: `<app-stat-card label="สายเข้า" value="1,248" icon="e-icons e-people" iconPosition="start" accent="good" [change]="changeOf(1248, 1102)" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'start',
    items: [
      { label: 'สายเข้า', value: '1,248', icon: 'e-icons e-people', accent: 'good', change: changeOf(1248, 1102) },
      { label: 'สายที่ไม่ได้รับ', value: '64', icon: 'e-icons e-close', accent: 'bad', change: changeOf(64, 52), invert: true },
      { label: 'เวลาคุยเฉลี่ย', value: '4:32', icon: 'e-icons e-clock', accent: 'cyan', change: changeOf(4.32, 4.1) },
      { label: 'คะแนนความพอใจ', value: '4.7', icon: 'e-icons e-star-filled', accent: 'amber', change: changeOf(4.7, 4.7) },
    ],
  },
  {
    id: 'activity',
    title: 'กิจกรรมผู้ใช้',
    description: 'ชิปไอคอนซ้าย ชื่อหัวข้อ ป้ายเปลี่ยนแปลงชิดขวา ตัวเลขใหญ่ และบรรทัดเทียบกับ 7 วันก่อน',
    snippet: `<app-stat-card label="ผู้ใช้ที่ใช้งาน" value="9,320" changePlacement="top" icon="e-icons e-people" changeLabel="เทียบ 7 วันก่อน" [change]="changeOf(9320, 8640)" />`,
    kind: 'card',
    placement: 'top',
    iconPosition: 'start',
    items: [
      { label: 'ผู้ใช้ที่ใช้งาน', value: '9,320', icon: 'e-icons e-people', accent: 'primary', change: changeOf(9320, 8640), changeLabel: 'เทียบ 7 วันก่อน' },
      { label: 'ผู้ใช้ใหม่', value: '1,184', icon: 'e-icons e-plus', accent: 'teal', change: changeOf(1184, 1302), changeLabel: 'เทียบ 7 วันก่อน' },
      { label: 'ผู้ใช้กลับมา', value: '4,057', icon: 'e-icons e-refresh', accent: 'violet', change: changeOf(4057, 3920), changeLabel: 'เทียบ 7 วันก่อน' },
    ],
  },
  {
    id: 'income',
    title: 'รายรับพร้อมป้ายสถานะ',
    description: 'ไอคอนสีนำหน้า ตัวเลขใหญ่ ป้ายเปลี่ยนแปลงข้างตัวเลข และข้อความเทียบกับเดือนก่อนด้านล่าง',
    snippet: `<app-stat-card label="รายรับ" value="฿312,400" icon="e-icons e-export" accent="good" [change]="changeOf(312400, 281000)" changeLabel="เทียบเดือนก่อน" />`,
    kind: 'card',
    placement: 'value',
    iconPosition: 'start',
    items: [
      { label: 'รายรับ', value: '฿312,400', icon: 'e-icons e-export', accent: 'good', change: changeOf(312400, 281000), changeLabel: 'เทียบเดือนก่อน' },
      { label: 'รายจ่าย', value: '฿198,250', icon: 'e-icons e-download', accent: 'coral', change: changeOf(198250, 176000), changeLabel: 'เทียบเดือนก่อน', invert: true },
      { label: 'กำไรสุทธิ', value: '฿114,150', icon: 'e-icons e-chart', accent: 'primary', change: changeOf(114150, 105000), changeLabel: 'เทียบเดือนก่อน' },
    ],
  },
  {
    id: 'trend',
    title: 'ตัวเลขพร้อมพื้นที่แนวโน้ม',
    description: 'ไอคอนอยู่มุมขวาบน ใต้ตัวเลขเป็นพื้นที่แนวโน้มแบบเรียบ สีตามชนิดของตัวชี้วัด',
    snippet: `<app-stat-spark label="คำสั่งซื้อ" value="3,842" type="Area" icon="e-icons e-table" iconPosition="end" [data]="points" [change]="changeOf(3842, 3510)" />`,
    kind: 'spark',
    placement: 'value',
    iconPosition: 'end',
    sparkType: 'Area',
    items: [
      { label: 'คำสั่งซื้อ', value: '3,842', icon: 'e-icons e-table', accent: 'primary', change: changeOf(3842, 3510), data: [220, 260, 240, 310, 290, 360, 340, 410, 384] },
      { label: 'ยอดขาย', value: '฿1.28M', icon: 'e-icons e-chart', accent: 'teal', change: changeOf(1.28, 1.14), data: [90, 110, 105, 130, 128, 150, 142, 170, 188] },
      { label: 'ตะกร้าที่ทิ้ง', value: '412', icon: 'e-icons e-close', accent: 'coral', change: changeOf(412, 380), invert: true, data: [30, 32, 35, 33, 38, 40, 39, 42, 44] },
    ],
  },
  {
    id: 'goal',
    title: 'ความคืบหน้าเป้าหมาย',
    description: 'ชื่อเป้าหมาย ยอดที่ทำได้จากเป้า แถบความคืบหน้า และเปอร์เซ็นต์ที่ถึงแล้ว ตัวเลขนับขึ้นเมื่อแสดงครั้งแรก',
    snippet: `<app-stat-goal title="รถในฝัน" [current]="26008" [target]="34678" currentText="฿26,008" targetText="฿34,678" accent="primary" />`,
    kind: 'goal',
    placement: 'value',
    iconPosition: 'none',
    items: [
      { label: 'รถในฝัน', value: '', accent: 'primary', current: 26008, target: 34678, currentText: '฿26,008', targetText: '฿34,678' },
      { label: 'เงินดาวน์บ้าน', value: '', accent: 'teal', current: 412000, target: 900000, currentText: '฿412,000', targetText: '฿900,000' },
      { label: 'กองทุนฉุกเฉิน', value: '', accent: 'amber', current: 87000, target: 90000, currentText: '฿87,000', targetText: '฿90,000' },
    ],
  },
];

@Component({
  selector: 'app-showcase-stat-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatCardComponent, StatGoalComponent, StatGridComponent, StatSparkComponent, SfButtonComponent],
  template: `
    <div class="ui-stack sb-gallery">
      <p class="ui-lead">
        บล็อกตัวเลขสถิติใน <code>shared/ui/stat</code> มี 12 แบบ การ์ดกระจกใบเดียวปรับได้ด้วยตำแหน่งไอคอน ตำแหน่งป้ายเปลี่ยนแปลง บรรทัดรายละเอียด และเส้นแนวโน้ม
        ป้ายมีเครื่องหมายบวกลบในข้อความ ไม่ใช้สีอย่างเดียว ตัวเลขนับขึ้นและการ์ดไล่เข้าทีละใบ และหยุดเองเมื่อผู้ใช้ลดการเคลื่อนไหว
      </p>

      @for (c of cases; track c.id) {
        <section class="sb-case" [attr.aria-labelledby]="'sb-' + c.id">
          <div class="sb-meta">
            <h3 class="sb-title" [id]="'sb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="sb-demo">
            <!-- A block starts when it scrolls into view, so its count-up and rise are seen. -->
            @defer (on viewport) {
              <app-stat-grid [min]="c.kind === 'goal' ? '260px' : '230px'">
                @for (item of c.items; track item.label; let i = $index) {
                  @switch (c.kind) {
                    @case ('spark') {
                      <app-stat-spark
                        [label]="item.label"
                        [value]="item.value"
                        [data]="item.data ?? []"
                        [type]="c.sparkType ?? 'Line'"
                        [change]="item.change ?? null"
                        [changePlacement]="c.placement"
                        [changeLabel]="item.changeLabel ?? ''"
                        [icon]="item.icon ?? ''"
                        [iconPosition]="c.iconPosition"
                        [accent]="item.accent ?? 'primary'"
                        [invertTone]="item.invert ?? false"
                        [index]="i"
                      />
                    }
                    @case ('goal') {
                      <app-stat-goal
                        [title]="item.label"
                        [current]="item.current ?? 0"
                        [target]="item.target ?? 0"
                        [currentText]="item.currentText ?? ''"
                        [targetText]="item.targetText ?? ''"
                        [accent]="item.accent ?? 'primary'"
                        [index]="i"
                      />
                    }
                    @default {
                      <app-stat-card
                        [label]="item.label"
                        [value]="item.value"
                        [unit]="item.unit ?? ''"
                        [change]="item.change ?? null"
                        [changePlacement]="c.placement"
                        [changeLabel]="item.changeLabel ?? ''"
                        [detail]="item.detail ?? ''"
                        [icon]="item.icon ?? ''"
                        [iconPosition]="c.iconPosition"
                        [accent]="item.accent ?? 'primary'"
                        [invertTone]="item.invert ?? false"
                        [hint]="item.hint ?? ''"
                        [index]="i"
                      >
                        @if (item.footer) {
                          <app-sf-button statFooter variant="flat" size="small" [content]="item.footer" (clicked)="log(c.id, item.footer + ' › ' + item.label)" />
                        }
                      </app-stat-card>
                    }
                  }
                }
              </app-stat-grid>
            } @placeholder {
              <div class="sb-hold"></div>
            }
          </div>

          <p class="sb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="sb-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sb-gallery { --ui-gap: var(--space-6); }
    .sb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .sb-meta { display: grid; gap: var(--space-0-5); }
    .sb-title { margin: 0; font-size: var(--text-lg); }
    .sb-demo { min-width: 0; }
    .sb-hold { min-height: 150px; }
    .sb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .sb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .sb-code pre {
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
export class ShowcaseStatBlocksScreen {
  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}
