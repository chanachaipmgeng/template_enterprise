import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RatingCategoriesComponent,
  RatingFeedbackComponent,
  RatingReviewComponent,
  RatingStarsComponent,
  RatingSummaryComponent,
  RatingThumbsComponent,
  type RatingCategory,
  type RatingFeedbackResult,
  type RatingThumbsValue,
} from '../../../shared/ui';
import { ShowcaseCaseComponent, type ShowcaseCase } from '../shared/showcase-case';

const CASES: readonly ShowcaseCase[] = [
  {
    id: 'summary',
    title: 'สรุปคะแนนพร้อมการกระจายตามดาว',
    description:
      'คะแนนเฉลี่ยตัวใหญ่ ดาวที่เต็มบางส่วน และแท่งต่อระดับดาว ส่งแค่จำนวนของแต่ละระดับ (5 ดาวก่อน) แล้วค่าเฉลี่ยกับยอดรวมคำนวณให้ แท่งขยายครั้งเดียวตอนเปิด',
    snippet: `<app-rating-summary [counts]="[182, 64, 21, 8, 5]" />`,
  },
  {
    id: 'review',
    title: 'การ์ดรีวิวของลูกค้า',
    description:
      'รูป ชื่อ ป้ายกำกับ ดาว หัวเรื่อง วันที่ และข้อความ ข้อความยาวจะพับไว้และมีปุ่มอ่านเพิ่มเติม กดมีประโยชน์ได้ครั้งเดียวและนับเพิ่มให้ทันที',
    snippet: `<app-rating-review name="สมชาย ใจดี" [rating]="5" title="คุ้มค่ามาก" body="..." (helpful)="onHelpful()" />`,
  },
  {
    id: 'emoji',
    title: 'แบบสอบถามความพึงพอใจด้วยหน้าตา',
    description:
      'เลือกหน้าตา 1 ใน 5 ตัวเลือก ตัวที่ไม่ได้เลือกจางลง ใช้ลูกศรซ้ายขวาเลื่อนได้ มีช่องความเห็นเพิ่มเติม ส่งแล้วขึ้นข้อความขอบคุณ',
    snippet: `<app-rating-feedback kind="emoji" title="วันนี้เป็นอย่างไรบ้าง" (submitted)="onSend($event)" />`,
  },
  {
    id: 'number',
    title: 'แบบสอบถามด้วยตัวเลข',
    description: 'ปุ่มเลข 1 ถึง 5 สีไล่จากแดงไปเขียวตามระดับ เหมาะกับคำถามที่ต้องการคะแนนตรงไปตรงมา ไม่มีช่องความเห็นได้',
    snippet: `<app-rating-feedback kind="number" [withComment]="false" title="แนะนำเราให้เพื่อนได้แค่ไหน" />`,
  },
  {
    id: 'categories',
    title: 'คะแนนรวมแยกตามหมวด',
    description: 'คะแนนรวมกับจำนวนรีวิวด้านซ้าย แท่งคะแนนของแต่ละหมวดด้านขวา เหมาะกับหน้าสินค้าหรือสถานที่',
    snippet: `<app-rating-categories [score]="4.6" [reviewCount]="1280" [categories]="categories" />`,
  },
  {
    id: 'thumbs',
    title: 'ถูกใจหรือไม่ถูกใจ',
    description: 'สองแบบ: ปุ่มกลมใหญ่พร้อมคำอธิบาย และปุ่มเล็กแนวนอนสำหรับบรรทัด "บทความนี้มีประโยชน์ไหม" กดซ้ำเพื่อยกเลิก',
    snippet: `<app-rating-thumbs variant="round" [(value)]="vote" />\n<app-rating-thumbs variant="inline" [(value)]="vote" />`,
  },
];

const LONG_REVIEW =
  'ใช้งานมาสองเดือนแล้ว ตั้งค่าครั้งแรกใช้เวลาไม่ถึงสิบนาที ทีมงานตอบคำถามเร็วมาก ส่วนรายงานที่ส่งออกเป็นไฟล์ก็เปิดใน Excel ได้ภาษาไทยไม่เพี้ยน ' +
  'ที่ชอบที่สุดคือหน้ารายการที่กรองและแบ่งหน้าได้ลื่น ข้อเสียมีนิดเดียวคือคู่มือบางหัวข้อยังไม่ละเอียด แต่โดยรวมคุ้มกับราคามาก แนะนำสำหรับทีมที่กำลังหาระบบแทนสเปรดชีต';

@Component({
  selector: 'app-showcase-reviews-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ShowcaseCaseComponent, 
    RatingStarsComponent,
    RatingSummaryComponent,
    RatingReviewComponent,
    RatingFeedbackComponent,
    RatingCategoriesComponent,
    RatingThumbsComponent,
  ],
  template: `
    <div class="ui-stack rv-gallery">
      <p class="ui-lead">
        บล็อกคะแนนและรีวิวใน <code>shared/ui/rating</code> ประกอบจากชิ้นส่วนเล็ก ได้แก่ ดาว ตัวเลือกหน้าตา/เลข แท่งคะแนน และปุ่มถูกใจ
        ใช้ได้ทั้งแบบอ่านอย่างเดียวและแบบโต้ตอบ
      </p>

      @for (c of cases; track c.id) {
        <app-showcase-case [case]="c" [lastEvent]="events()[c.id]">
          <div class="rv-demo" [class.rv-demo--center]="c.id === 'thumbs'">
            <!-- A block starts when it scrolls into view, so its rise and count-up are seen. -->
            @defer (on viewport) {
            @switch (c.id) {
              @case ('summary') {
                <app-rating-summary class="ui-rise" [counts]="counts" />
              }
              @case ('review') {
                <app-rating-review
                  class="ui-rise"
                  name="สมชาย ใจดี"
                  personId="reviewer-1"
                  joined="เป็นสมาชิกตั้งแต่ปี 2565"
                  tag="ผู้ซื้อจริง"
                  [rating]="5"
                  title="คุ้มค่ามาก"
                  date="12 ธ.ค. 2569"
                  [body]="longReview"
                  [helpfulCount]="24"
                  (helpful)="log(c.id, 'กดมีประโยชน์')"
                  (reported)="log(c.id, 'รายงานรีวิว')"
                />
              }
              @case ('emoji') {
                <app-rating-feedback
                  #emojiFeedback
                  class="ui-rise"
                  kind="emoji"
                  title="วันนี้เป็นอย่างไรบ้าง"
                  description="บอกความรู้สึกของคุณต่อบริการของเรา"
                  (submitted)="logSent(c.id, $event)"
                />
                <button type="button" class="ui-focus ui-btn-reset rv-reset" (click)="emojiFeedback.reset()">ตอบอีกครั้ง</button>
              }
              @case ('number') {
                <app-rating-feedback
                  #numberFeedback
                  class="ui-rise"
                  kind="number"
                  title="คุณจะแนะนำเราให้เพื่อนแค่ไหน"
                  description="1 คือไม่แนะนำ 5 คือแนะนำแน่นอน"
                  [withComment]="false"
                  (submitted)="logSent(c.id, $event)"
                />
                <button type="button" class="ui-focus ui-btn-reset rv-reset" (click)="numberFeedback.reset()">ตอบอีกครั้ง</button>
              }
              @case ('categories') {
                <app-rating-categories class="ui-rise" [score]="4.6" [reviewCount]="1280" [categories]="categories" />
              }
              @case ('thumbs') {
                <div class="rv-row">
                  <app-rating-thumbs variant="round" [value]="roundVote()" (valueChange)="vote(c.id, 'round', $event)" />
                  <div class="rv-inline">
                    <span class="rv-ask">บทความนี้มีประโยชน์ไหม</span>
                    <app-rating-thumbs variant="inline" [value]="inlineVote()" (valueChange)="vote(c.id, 'inline', $event)" />
                  </div>
                </div>
              }
            }
            } @placeholder {
              <div class="rv-hold"></div>
            }
          </div>

          @if (c.id === 'summary') {
            <div class="rv-stars">
              <span class="ui-eyebrow">ดาวแบบโต้ตอบ</span>
              <app-rating-stars [(value)]="stars" [allowReset]="true" size="lg" />
              <span class="tabular-nums rv-value">{{ stars() }} / 5</span>
            </div>
          }
        </app-showcase-case>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rv-gallery { --ui-gap: var(--space-6); }
    .rv-demo { display: grid; justify-items: center; gap: var(--space-3); min-width: 0; }
    .rv-demo > * { width: 100%; max-width: 640px; }
    .rv-demo--center > * { max-width: none; width: auto; }
    .rv-hold { min-height: 220px; }
    .rv-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-8, 40px); }
    .rv-inline { display: grid; justify-items: center; gap: var(--space-2); }
    .rv-ask { color: var(--muted); font-size: var(--text-md); }
    .rv-reset {
      justify-self: center;
      width: auto;
      color: var(--primary-bright);
      font-size: var(--text-sm);
      cursor: pointer;
      border-radius: var(--radius-xs);
    }
    .rv-reset:hover { text-decoration: underline; }    .rv-stars { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
    .rv-value { color: var(--muted); font-size: var(--text-md); }
  `,
})
export class ShowcaseReviewsScreen {
  protected readonly cases = CASES;
  protected readonly counts = [182, 64, 21, 8, 5];
  protected readonly longReview = LONG_REVIEW;
  protected readonly categories: readonly RatingCategory[] = [
    { label: 'ความสะอาด', value: 4.8 },
    { label: 'การบริการ', value: 4.6 },
    { label: 'ทำเล', value: 4.4 },
    { label: 'ความคุ้มค่า', value: 4.1 },
  ];

  protected readonly stars = signal(3);
  protected readonly roundVote = signal<RatingThumbsValue>(null);
  protected readonly inlineVote = signal<RatingThumbsValue>(null);
  protected readonly events = signal<Record<string, string>>({});

  protected vote(caseId: string, which: 'round' | 'inline', value: RatingThumbsValue): void {
    (which === 'round' ? this.roundVote : this.inlineVote).set(value);
    this.log(caseId, `${which === 'round' ? 'ปุ่มกลม' : 'ปุ่มเล็ก'} › ${value ?? 'ยกเลิก'}`);
  }

  protected logSent(caseId: string, result: RatingFeedbackResult): void {
    this.log(caseId, `ส่งแล้ว › ${result.value} ดาว${result.comment ? ` "${result.comment}"` : ''}`);
  }

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}
