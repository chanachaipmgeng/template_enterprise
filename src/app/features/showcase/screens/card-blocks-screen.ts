import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CardAuthorFootComponent,
  CardAuthorHeadComponent,
  CardBadgeComponent,
  CardBenefitsCtaComponent,
  CardRatingComponent,
  CardSimpleComponent,
  CardSplitComponent,
  CardTextActionComponent,
  type CardItem,
  type CardOffer,
  type CardRated,
} from '../../../shared/ui';

interface CardCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly CardCase[] = [
  {
    id: 'simple',
    title: 'การ์ดพื้นฐาน',
    description: 'ภาพปก หัวข้อ ข้อความ และปุ่มไอคอนเปิดรายละเอียด ภาพปกเป็นแผ่นสีไล่เฉดกับไอคอน ไม่ใช้รูปจากภายนอก',
    snippet: `<app-card-simple [items]="places" (opened)="onOpen($event)" />`,
  },
  {
    id: 'rounded',
    title: 'มุมโค้งและเว้นระยะ',
    description: 'ภาพปกเว้นขอบและมุมโค้งภายในการ์ด เหลือเพียงหัวข้อกับข้อความสำหรับอ่านอย่างเดียว',
    snippet: `<app-card-simple appearance="rounded" [items]="trends" />`,
  },
  {
    id: 'rounded-action',
    title: 'มุมโค้งพร้อมปุ่ม',
    description: 'ภาพปกเว้นขอบ หัวข้อ ข้อความ และปุ่มเริ่มต้นใช้งานที่ส่งการ์ดกลับทาง opened',
    snippet: `<app-card-simple appearance="rounded-action" [items]="trails" (opened)="onStart($event)" />`,
  },
  {
    id: 'author',
    title: 'การ์ดพร้อมอวาตาร์',
    description: 'เปิดด้วยชื่อและตำแหน่งผู้เขียน ตามด้วยหัวข้อและเนื้อหา อวาตาร์เป็นตัวอักษรย่อสีคงที่ตามชื่อ',
    snippet: `<app-card-author-head [items]="articles" />`,
  },
  {
    id: 'author-edit',
    title: 'อวาตาร์และปุ่มแก้ไข',
    description: 'เหมือนแบบก่อนหน้าแต่มีปุ่มแก้ไขแบบกลมข้างผู้เขียน ปุ่มมีชื่อกำกับว่าแก้ไขการ์ดใบไหน',
    snippet: `<app-card-author-head [items]="drafts" [editable]="true" (edit)="onEdit($event)" />`,
  },
  {
    id: 'benefits',
    title: 'ข้อดีพร้อมปุ่มเริ่มเลย',
    description: 'ไอคอน ชื่อ และคำโปรย ตามด้วยรายการข้อดีที่ไล่เข้าทีละบรรทัด และปุ่มเต็มความกว้างท้ายการ์ด',
    snippet: `<app-card-benefits-cta [offers]="offers" (started)="onStart($event)" />`,
  },
  {
    id: 'badge',
    title: 'การ์ดพร้อมป้ายหมวด',
    description: 'ท้ายการ์ดมีป้าย #หมวดหมู่ สีตามภาพปก ป้ายเป็นตัวอักษร ไม่พึ่งสีอย่างเดียว',
    snippet: `<app-card-badge [items]="spots" />`,
  },
  {
    id: 'split-start',
    title: 'ภาพแยกด้านซ้าย',
    description: 'ภาพอยู่ซ้าย ข้อความและปุ่มดูรายละเอียดอยู่ขวา เมื่อการ์ดแคบกว่า 420px จะพับเป็นภาพบนข้อความล่างเอง',
    snippet: `<app-card-split side="start" meta="button" [items]="landscapes" (opened)="onOpen($event)" />`,
  },
  {
    id: 'text-author',
    title: 'การ์ดเน้นข้อความ',
    description: 'หัวข้อ ข้อความ และผู้เขียนท้ายการ์ด ไม่มีภาพจึงอ่านเร็วและกินที่น้อย',
    snippet: `<app-card-author-foot appearance="text" [items]="stories" />`,
  },
  {
    id: 'split-author',
    title: 'ภาพซ้ายพร้อมผู้เขียน',
    description: 'ภาพอยู่ซ้าย ฝั่งขวาเริ่มด้วยผู้เขียน แล้วตามด้วยหัวข้อและข้อความ',
    snippet: `<app-card-split side="start" meta="author" [items]="techs" />`,
  },
  {
    id: 'profile',
    title: 'การ์ดโปรไฟล์ผู้เขียน',
    description: 'ภาพปกด้านบน หัวข้อและข้อความ แล้วจบด้วยผู้เขียน ตำแหน่ง และวันที่ที่ชิดขวา',
    snippet: `<app-card-author-foot appearance="cover" [items]="stays" />`,
  },
  {
    id: 'rating',
    title: 'อวาตาร์และคะแนน',
    description: 'ไอคอน หัวข้อ ข้อความ ตามด้วยกลุ่มอวาตาร์ผู้รีวิวที่คลี่ออกเมื่อชี้การ์ด และดาวคะแนนกับตัวเลขที่นับขึ้นเมื่อเห็นการ์ด',
    snippet: `<app-card-rating [items]="rated" [max]="3" />`,
  },
  {
    id: 'split-end',
    title: 'ภาพแยกด้านขวา',
    description: 'ป้ายหมวดเล็กๆ หัวข้อ และข้อความอยู่ซ้าย ภาพอยู่ขวา เหมาะกับเนื้อหาองค์กรที่ดูเป็นทางการ',
    snippet: `<app-card-split side="end" meta="category" [items]="templates" />`,
  },
  {
    id: 'link',
    title: 'การ์ดพร้อมลิงก์ดูเพิ่มเติม',
    description: 'หัวข้อ ข้อความ และปุ่มตัวอักษรที่มีลูกศรเลื่อนไปทางขวาเมื่อชี้หรือโฟกัส',
    snippet: `<app-card-text-action action="link" [items]="notes" (opened)="onOpen($event)" />`,
  },
  {
    id: 'cta',
    title: 'การ์ดพร้อมปุ่มชวนทำ',
    description: 'หัวข้อ ข้อความ และปุ่มดูเพิ่มเติมแบบเต็มสี เป็นแบบที่เรียบที่สุดในชุดนี้',
    snippet: `<app-card-text-action action="button" [items]="tips" (opened)="onOpen($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-card-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CardSimpleComponent,
    CardAuthorHeadComponent,
    CardBenefitsCtaComponent,
    CardBadgeComponent,
    CardSplitComponent,
    CardAuthorFootComponent,
    CardRatingComponent,
    CardTextActionComponent,
  ],
  template: `
    <div class="ui-stack cv-gallery">
      <p class="ui-lead">
        บล็อกการ์ดใน <code>shared/ui/content-card</code> มี 15 แบบ ประกอบจากการ์ดกระจก <code>app-content-card</code> ภาพปกสี <code>app-card-media</code> ผู้เขียน
        กลุ่มอวาตาร์ รายการข้อดี และลิงก์ ทุกใบไล่เข้าทีละใบเมื่อเลื่อนมาถึง ยกขึ้นเมื่อชี้ และปุ่มทุกปุ่มส่งเหตุการณ์กลับให้หน้า
      </p>

      @for (c of cases; track c.id) {
        <section class="cv-case" [attr.aria-labelledby]="'cv-' + c.id">
          <div class="cv-meta">
            <h3 class="cv-title" [id]="'cv-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="cv-demo">
            <!-- Cards rise in when the block scrolls into view. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('simple') {
                  <app-card-simple [items]="places" [label]="c.title" (opened)="log(c.id, 'เปิด: ' + $event.title)" />
                }
                @case ('rounded') {
                  <app-card-simple appearance="rounded" [items]="trends" [label]="c.title" />
                }
                @case ('rounded-action') {
                  <app-card-simple appearance="rounded-action" [items]="trails" [label]="c.title" (opened)="log(c.id, 'เริ่มต้น: ' + $event.title)" />
                }
                @case ('author') {
                  <app-card-author-head [items]="articles" [label]="c.title" />
                }
                @case ('author-edit') {
                  <app-card-author-head [items]="drafts" [editable]="true" [label]="c.title" (edit)="log(c.id, 'แก้ไข: ' + $event.title)" />
                }
                @case ('benefits') {
                  <app-card-benefits-cta [offers]="offers" [label]="c.title" (started)="log(c.id, 'เริ่มเลย: ' + $event.name)" />
                }
                @case ('badge') {
                  <app-card-badge [items]="spots" [label]="c.title" />
                }
                @case ('split-start') {
                  <app-card-split side="start" meta="button" [items]="landscapes" [label]="c.title" (opened)="log(c.id, 'ดูรายละเอียด: ' + $event.title)" />
                }
                @case ('text-author') {
                  <app-card-author-foot appearance="text" [items]="stories" [label]="c.title" />
                }
                @case ('split-author') {
                  <app-card-split side="start" meta="author" [items]="techs" [label]="c.title" />
                }
                @case ('profile') {
                  <app-card-author-foot appearance="cover" [items]="stays" [label]="c.title" />
                }
                @case ('rating') {
                  <app-card-rating [items]="rated" [max]="3" [label]="c.title" />
                }
                @case ('split-end') {
                  <app-card-split side="end" meta="category" [items]="templates" [label]="c.title" />
                }
                @case ('link') {
                  <app-card-text-action action="link" [items]="notes" [label]="c.title" (opened)="log(c.id, 'ดูเพิ่มเติม: ' + $event.title)" />
                }
                @case ('cta') {
                  <app-card-text-action action="button" [items]="tips" [label]="c.title" (opened)="log(c.id, 'ดูเพิ่มเติม: ' + $event.title)" />
                }
              }
            } @placeholder {
              <div class="cv-hold"></div>
            }
          </div>

          <p class="cv-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="cv-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cv-gallery { --ui-gap: var(--space-6); }
    .cv-case { display: grid; gap: var(--space-2); min-width: 0; }
    .cv-meta { display: grid; gap: var(--space-0-5); }
    .cv-title { margin: 0; font-size: var(--text-lg); }
    .cv-demo { min-width: 0; }
    .cv-hold { min-height: 260px; }
    .cv-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cv-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseCardBlocksScreen {
  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});

  protected readonly places: readonly CardItem[] = [
    { id: 'p1', title: 'การผจญภัยรออยู่', text: 'ค้นพบจุดหมายท่องเที่ยวที่มีประสบการณ์เฉพาะตัวและทิวทัศน์ตระการตา ตั้งแต่ชายหาดเงียบสงบไปจนถึงภูเขาสูงชัน', glyph: 'mountain' },
    { id: 'p2', title: 'อาหารรสเลิศ', text: 'ดื่มด่ำโลกอาหารด้วยสูตรอาหารระดับกูร์เมต์และเคล็ดลับการปรุง ทั้งสำหรับเชฟมืออาชีพและคนทำอาหารที่บ้าน', glyph: 'food' },
    { id: 'p3', title: 'เพิ่มพลังการทำงาน', text: 'ไขความลับของการทำงานให้ได้มากขึ้น ด้วยเคล็ดลับและเครื่องมือที่ช่วยให้จัดระเบียบและมีสมาธิ', glyph: 'task' },
  ];

  protected readonly trends: readonly CardItem[] = [
    { id: 't1', title: 'เทรนด์แฟชั่น', text: 'ติดตามเทรนด์แฟชั่นฤดูใบไม้ผลิที่กำลังมาแรง ตั้งแต่ลายดอกไม้สดใสไปจนถึงโทนพาสเทล ให้ลุคของคุณทันสมัยอยู่เสมอ', glyph: 'bag' },
    { id: 't2', title: 'ออกกำลังกายขั้นสุด', text: 'ปรับกิจวัตรการออกกำลังกายด้วยโปรแกรมที่สร้างความแข็งแรงและความอดทน ไม่ว่าจะชอบแบบเข้มข้นสลับพักหรือแบบสบายๆ', glyph: 'fitness' },
    { id: 't3', title: 'นวัตกรรมเทคโนโลยี', text: 'สำรวจความก้าวหน้าที่กำลังเปลี่ยนโลก ตั้งแต่แกดเจ็ตสุดล้ำไปจนถึงซอฟต์แวร์ปฏิวัติวงการ', glyph: 'chip' },
  ];

  protected readonly trails: readonly CardItem[] = [
    { id: 'r1', title: 'เส้นทางผจญภัย', text: 'ท่องเส้นทางธรรมชาติและทางลับที่เหมาะกับคนรักป่า เพลิดเพลินกับวิวงาม อากาศสดชื่น และความตื่นเต้นของการค้นพบทุกก้าว', glyph: 'compass' },
    { id: 'r2', title: 'แลนด์มาร์กทางประวัติศาสตร์', text: 'เยือนสถานที่สำคัญที่เล่าเรื่องราวของยุคสมัยต่างๆ สถาปัตยกรรมงดงามและเรื่องเล่าที่ไม่เคยเก่า', glyph: 'landmark' },
    { id: 'r3', title: 'ตลาดริมทางคึกคัก', text: 'เดินเล่นในตลาดที่เต็มไปด้วยของแปลก ขนมอร่อย และงานฝีมือท้องถิ่น ดื่มด่ำบรรยากาศและวัฒนธรรมของพื้นที่', glyph: 'food' },
  ];

  protected readonly articles: readonly CardItem[] = [
    { id: 'a1', title: 'มุมลับของเมือง', text: 'ไปดูมุมลับในย่านของคุณ ไม่ว่าจะเป็นคาเฟ่เล็กๆ ร้านหนังสือน่ารัก หรือสวนที่ซ่อนอยู่ ลองหาที่ใหม่ๆ ไปเที่ยว', author: { name: 'สมชาย ใจดี', role: 'นักเขียนเนื้อหา' } },
    { id: 'a2', title: 'สูตรอาหารด่วน', text: 'ทำอาหารอร่อยด้วยแรงน้อยนิด เหมาะกับคืนวันธรรมดาที่ยุ่งหรือมื้อค่ำแบบกะทันหัน ใช้วัตถุดิบง่ายๆ', author: { name: 'วิภา รักงาน', role: 'นักเดินทาง' } },
    { id: 'a3', title: 'อ่านหนังสืออย่างได้ผล', text: 'ยกระดับการอ่านหนังสือด้วยวิธีที่พิสูจน์แล้วว่าช่วยให้จดจ่อและจำได้ดี พร้อมเทคนิคบริหารเวลา', author: { name: 'นภา ศรีสุข', role: 'อาจารย์' } },
  ];

  protected readonly drafts: readonly CardItem[] = [
    { id: 'd1', title: 'จุดหมายท่องเที่ยว', text: 'ค้นพบจุดหมายท่องเที่ยวสุดน่าตื่นเต้นทั่วโลก ตั้งแต่ชายหาดสวยจนถึงเมืองใหญ่ รายการที่คัดมาแล้วช่วยวางแผนทริปในฝันได้', author: { name: 'ธนา วงศ์สกุล', role: 'ผู้สร้างเนื้อหา' } },
    { id: 'd2', title: 'ไลฟ์สไตล์สุขภาพดี', text: 'ใส่ใจสุขภาพด้วยเคล็ดลับที่ทำตามง่าย ตั้งแต่ไอเดียมื้ออาหารไปจนถึงตารางออกกำลังกายที่ใช้ได้จริง', author: { name: 'มนัส พึ่งบุญ', role: 'นักเขียนเรื่องสั้น' } },
    { id: 'd3', title: 'แกดเจ็ตน่าใช้', text: 'ตามทันแกดเจ็ตและนวัตกรรมล่าสุด บทวิจารณ์และการเปรียบเทียบช่วยให้เลือกอุปกรณ์ที่ตรงกับความต้องการ', author: { name: 'กมล ทองดี', role: 'นักเขียนบท' } },
  ];

  protected readonly offers: readonly CardOffer[] = [
    {
      id: 'o1',
      name: 'จุดหมายสุดอลัง',
      tagline: 'สถานที่ตระการตาสำหรับการผจญภัยครั้งถัดไป',
      glyph: 'globe',
      tone: 'teal',
      benefits: ['เพลิดเพลินกับทิวทัศน์และวิวที่งดงาม', 'สัมผัสประเพณีท้องถิ่นที่เป็นเอกลักษณ์', 'ร่วมกิจกรรมกลางแจ้งสุดตื่นเต้น', 'พบสถานที่สงบสำหรับพักผ่อน', 'อาหารพื้นถิ่นแท้ๆ จากหลายภูมิภาค'],
    },
    {
      id: 'o2',
      name: 'สมาร์ทโฮม',
      tagline: 'ประสบการณ์เฉพาะตัวสำหรับทุกบ้าน',
      glyph: 'home',
      tone: 'violet',
      benefits: ['ปกป้องบ้านด้วยระบบรักษาความปลอดภัยขั้นสูง', 'ควบคุมอุปกรณ์จากระยะไกลได้ง่ายๆ', 'ใช้พลังงานคุ้มค่าและลดค่าไฟ', 'ปรับแสงและการตั้งค่าตามความชอบ', 'เชื่อมต่อและจัดการอุปกรณ์อัจฉริยะได้หลายชนิด'],
    },
  ];

  protected readonly spots: readonly CardItem[] = [
    { id: 's1', title: 'เมืองลับที่น่าค้นหา', text: 'สำรวจเมืองที่ยังไม่ค่อยมีคนรู้จัก ซึ่งซ่อนสมบัติและประสบการณ์เฉพาะตัวไว้ ตั้งแต่ตรอกเล็กๆ ตลาดท้องถิ่น ไปจนถึงย่านวัฒนธรรม', glyph: 'location', category: 'เมืองลับ' },
    { id: 's2', title: 'ความมหัศจรรย์ของธรรมชาติ', text: 'ชมสิ่งมหัศจรรย์ที่แสดงความหลากหลายของโลก ตั้งแต่น้ำตกสง่างาม เทือกเขาสูงตระหง่าน ไปจนถึงทะเลทรายกว้างใหญ่', glyph: 'sun', category: 'ธรรมชาติ' },
    { id: 's3', title: 'แลนด์มาร์กทางประวัติศาสตร์', text: 'เยือนสถานที่ที่เล่าเรื่องในอดีต เดินชมซากโบราณ อนุสาวรีย์ใหญ่ และสิ่งก่อสร้างที่เป็นสัญลักษณ์ของยุคสมัย', glyph: 'landmark', category: 'ประวัติศาสตร์' },
  ];

  protected readonly landscapes: readonly CardItem[] = [
    { id: 'l1', title: 'ภูเขาตระหง่าน', text: 'สัมผัสความยิ่งใหญ่ของยอดเขาและภูมิประเทศขรุขระ ทั้งเดินป่าผ่านหุบเขาเขียวขจีหรือพิชิตยอดที่ท้าทาย', glyph: 'mountain', tone: 'teal' },
    { id: 'l2', title: 'ชายหาดสงบ', text: 'พักผ่อนบนหาดทรายขาวและน้ำใสราวคริสตัล ว่ายน้ำ อาบแดด และเดินเล่นริมทะเลตามจังหวะคลื่น', glyph: 'sun', tone: 'amber' },
    { id: 'l3', title: 'หมู่บ้านน่ารัก', text: 'ดื่มด่ำบรรยากาศอบอุ่นของหมู่บ้านสวย เดินตามถนนปูหิน ร้านเล็กๆ และคาเฟ่ที่เป็นมิตร', glyph: 'home', tone: 'coral' },
    { id: 'l4', title: 'มหานครคึกคัก', text: 'สัมผัสพลังของเมืองใหญ่ที่มีแลนด์มาร์ก อาหารหลากหลาย และกลางคืนที่มีชีวิตชีวา ตั้งแต่ตึกระฟ้าถึงแหล่งวัฒนธรรม', glyph: 'building', tone: 'violet' },
  ];

  protected readonly stories: readonly CardItem[] = [
    { id: 'k1', title: 'ป่าเขียวมนต์เสน่ห์', text: 'เดินท่ามกลางป่าเขียวที่มีต้นไม้สูงและสัตว์ป่า พบเส้นทางเงียบสงบ ลำธารสวย และเสียงธรรมชาติที่ผ่อนคลาย', author: { name: 'สมชาย ใจดี', role: 'นักเขียนเนื้อหา' } },
    { id: 'k2', title: 'เกาะแดดจ้า', text: 'หนีไปเกาะที่มีน้ำสีเทอร์ควอยซ์และหาดทราย เล่นกีฬาทางน้ำ นอนริมหาด และลิ้มรสอาหารท้องถิ่น', author: { name: 'ธนา วงศ์สกุล', role: 'นักเขียนบท' } },
    { id: 'k3', title: 'เมืองหลวงทางวัฒนธรรม', text: 'ดำดิ่งสู่ผืนผ้าทางวัฒนธรรมของเมืองระดับโลก ชมพิพิธภัณฑ์ แหล่งประวัติศาสตร์ และย่านที่เล่าเรื่องศิลปะ', author: { name: 'ลลิตา สุขสันต์', role: 'ผู้กำกับ' } },
  ];

  protected readonly techs: readonly CardItem[] = [
    { id: 'c1', title: 'นวัตกรรมเอไอ', text: 'สัมผัสอนาคตกับนวัตกรรมที่ขับเคลื่อนด้วยเอไอ ตั้งแต่ผู้ช่วยเสมือนไปจนถึงระบบอัตโนมัติ', glyph: 'sparkle', tone: 'violet', author: { name: 'กมล ทองดี', role: 'นักเขียนเนื้อหา' } },
    { id: 'c2', title: 'โซลูชันความปลอดภัยไซเบอร์', text: 'ปลอดภัยบนโลกออนไลน์ ปกป้องข้อมูล อุปกรณ์ และความเป็นส่วนตัวจากภัยดิจิทัล', glyph: 'shield', tone: 'teal', author: { name: 'มนัส พึ่งบุญ', role: 'นักเขียนเนื้อหา' } },
    { id: 'c3', title: 'โลกเสมือนจริง', text: 'ก้าวเข้าสู่โลกเสมือนด้วยเทคโนโลยี VR ล้ำสมัย เล่นเกม ทดลอง และเรียนรู้แบบที่ไม่เคยเป็นมาก่อน', glyph: 'globe', tone: 'cyan', author: { name: 'วิภา รักงาน', role: 'นักเขียนเนื้อหา' } },
    { id: 'c4', title: 'เทคโนโลยีสมาร์ทโฮม', text: 'อัปเกรดบ้านด้วยเทคโนโลยีอัจฉริยะเพื่อความสะดวกและปลอดภัย ควบคุมไฟและอุปกรณ์ด้วยเสียงหรือแอป', glyph: 'home', tone: 'amber', author: { name: 'ปกรณ์ แก้วมณี', role: 'นักเขียนเนื้อหา' } },
  ];

  protected readonly stays: readonly CardItem[] = [
    { id: 'y1', title: 'กระท่อมบนเขา', text: 'สัมผัสความอบอุ่นและเสน่ห์ของกระท่อมไม้ท่ามกลางวิวสวย เป็นที่พักผ่อนที่ลงตัวพร้อมสิ่งอำนวยความสะดวกครบ', glyph: 'home', tone: 'teal', author: { name: 'ปกรณ์ แก้วมณี', role: 'นักออกแบบกราฟิก', date: '2026-04-17' } },
    { id: 'y2', title: 'ถนนในเมืองคึกคัก', text: 'ดำดิ่งสู่ชีวิตบนถนนในเมืองที่เต็มไปด้วยร้านค้า คาเฟ่ และความบันเทิง สัมผัสจังหวะของเมืองและวัฒนธรรม', glyph: 'building', tone: 'violet', author: { name: 'ธนา วงศ์สกุล', role: 'นักพัฒนาเว็บ', date: '2026-04-23' } },
    { id: 'y3', title: 'รีสอร์ตริมทะเล', text: 'เพลิดเพลินกับความหรูหราและความผ่อนคลายที่รีสอร์ตวิวทะเล พร้อมกิจกรรมริมหาดและอาหารชั้นเลิศ', glyph: 'palm', tone: 'cyan', author: { name: 'ลลิตา สุขสันต์', role: 'ผู้สร้างเนื้อหา', date: '2026-04-09' } },
  ];

  protected readonly rated: readonly CardRated[] = [
    {
      id: 'z1',
      title: 'สวนสนุกผจญภัย',
      text: 'ดื่มด่ำกับเครื่องเล่นสุดเร้าใจ สนามฝึกอุปสรรค และกิจกรรมกลางแจ้ง เหมาะกับครอบครัวและสายผจญภัย',
      glyph: 'star',
      tone: 'coral',
      rating: 4.8,
      reviewCount: 1280,
      reviewers: ['สมชาย ใจดี', 'วิภา รักงาน', 'นภา ศรีสุข', 'ปกรณ์ แก้วมณี', 'ธนา วงศ์สกุล'],
    },
    {
      id: 'z2',
      title: 'โรงแรมใจกลางเมือง',
      text: 'พักอย่างมีสไตล์ในโรงแรมทันสมัยที่บริการเยี่ยม ห้องพักเก๋ ร้านอาหารระดับดี และเดินทางเข้าเมืองสะดวก',
      glyph: 'building',
      tone: 'primary',
      rating: 4.5,
      reviewCount: 642,
      reviewers: ['มนัส พึ่งบุญ', 'กมล ทองดี', 'ลลิตา สุขสันต์'],
    },
    {
      id: 'z3',
      title: 'เมืองชายทะเล',
      text: 'เยือนเมืองริมทะเลที่มีถนนน่าเดิน หาดสวย และวัฒนธรรมท้องถิ่น นั่งผ่อนคลายริมฝั่งพร้อมอาหารทะเลสดๆ',
      glyph: 'palm',
      tone: 'cyan',
      rating: 4.2,
      reviewCount: 95,
      reviewers: ['สมชาย ใจดี', 'นภา ศรีสุข'],
    },
  ];

  protected readonly templates: readonly CardItem[] = [
    { id: 'm1', title: 'โอเอซิสในเมือง', text: 'พบมุมสงบกลางเมืองวุ่นวาย ทั้งสวนสาธารณะ สวนดาดฟ้า และมุมอบอุ่นที่ช่วยให้หลบจากความเร่งรีบ', glyph: 'building', category: 'เทมเพลตองค์กร', tone: 'primary' },
    { id: 'm2', title: 'ซาฟารีชมสัตว์ป่า', text: 'ออกซาฟารีชมสัตว์แปลกตาในถิ่นอาศัยจริง ใกล้ชิดสัตว์ใหญ่และทิวทัศน์งดงาม', glyph: 'compass', category: 'เทมเพลตธรรมชาติ', tone: 'good' },
    { id: 'm3', title: 'เกาะพักผ่อน', text: 'เกาะสวยที่มีหาดขาว น้ำใส และรีสอร์ตหรู เหมาะกับการพักผ่อน ผจญภัย และดูชีวิตใต้ทะเล', glyph: 'palm', category: 'เทมเพลตธรรมชาติ', tone: 'teal' },
    { id: 'm4', title: 'โรงแรมบูติก', text: 'ที่พักที่มีเสน่ห์เฉพาะตัวและบริการใส่ใจ ทุกแห่งมีห้องสไตล์เก๋และสิ่งอำนวยความสะดวกพิเศษ', glyph: 'home', category: 'เทมเพลตองค์กร', tone: 'violet' },
  ];

  protected readonly notes: readonly CardItem[] = [
    { id: 'n1', title: 'ป่าเขียวมนต์เสน่ห์', text: 'เดินท่ามกลางป่าเขียวที่มีต้นไม้สูงและสัตว์ป่า พบเส้นทางเงียบสงบ ลำธารสวย และเสียงธรรมชาติที่ผ่อนคลาย' },
    { id: 'n2', title: 'เมืองหลวงทางวัฒนธรรม', text: 'ดำดิ่งสู่ผืนผ้าทางวัฒนธรรมของเมืองระดับโลก ชมพิพิธภัณฑ์ แหล่งประวัติศาสตร์ และย่านที่เล่าเรื่องศิลปะ' },
    { id: 'n3', title: 'เกาะแดดจ้า', text: 'หนีไปเกาะที่มีน้ำสีเทอร์ควอยซ์และหาดทราย เล่นกีฬาทางน้ำ นอนริมหาด และลิ้มรสอาหารท้องถิ่น' },
  ];

  protected readonly tips: readonly CardItem[] = [
    { id: 'u1', title: 'อ่านหนังสืออย่างได้ผล', text: 'ยกระดับการอ่านด้วยวิธีที่พิสูจน์แล้วว่าช่วยให้จดจ่อและจำได้ดี พร้อมเทคนิคบริหารเวลาและวิธีเรียนรู้แบบลงมือทำ' },
    { id: 'u2', title: 'สูตรอาหารด่วน', text: 'ทำอาหารอร่อยด้วยแรงน้อยนิด เหมาะกับคืนวันธรรมดาที่ยุ่งหรือมื้อค่ำแบบกะทันหัน ใช้วัตถุดิบง่ายๆ' },
    { id: 'u3', title: 'มุมลับของเมือง', text: 'ไปดูมุมลับในย่านของคุณ ไม่ว่าจะเป็นคาเฟ่เล็กๆ ร้านหนังสือน่ารัก หรือสวนที่ซ่อนอยู่' },
  ];

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}
