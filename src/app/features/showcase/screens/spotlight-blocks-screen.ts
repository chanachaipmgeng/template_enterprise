import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import {
  SPOTLIGHT_EVENTS,
  SPOTLIGHT_NOTICES,
  SPOTLIGHT_STEPS,
  SpotlightCompactComponent,
  SpotlightEventsComponent,
  SpotlightNoticesComponent,
  SpotlightStepsComponent,
  type SpotlightItem,
} from '../../../shared/ui';
import { ShowcaseCaseComponent, type ShowcaseCase } from '../shared/showcase-case';

type CaseId = 'steps' | 'events' | 'notices' | 'compact';

interface SpotlightCase extends ShowcaseCase {
  id: CaseId;
}

const CASES: readonly SpotlightCase[] = [
  {
    id: 'steps',
    title: 'ขั้นตอนการใช้งาน',
    description:
      'รายการหมายเลข 01 02 03 ทางซ้าย การ์ดสื่อทางขวาเปลี่ยนตามข้อที่เลือก แถบความคืบหน้าใต้รายการเต็มทีละช่วงแล้วเลื่อนไปข้อถัดไปเอง (วนกลับข้อแรกเมื่อจบ) หยุดเมื่อเอาเมาส์ชี้หรือโฟกัสด้วยคีย์บอร์ดอยู่ในบล็อก ปุ่มหยุดเล่นอยู่ข้างแถบ ใช้ลูกศรขึ้นลง Home End เลือกข้อ ลูกศรกลมบนการ์ดเป็นปุ่มเรียกใช้งาน',
    snippet: `<app-spotlight-steps [(active)]="step" [autoplayMs]="6000" (ctaClicked)="start($event)" />`,
  },
  {
    id: 'events',
    title: 'กิจกรรมที่กำลังจะมาถึง',
    description:
      'แต่ละแถวนำด้วยบล็อกวันที่ (วันกับเดือนย่อ ตามภาษาของหน้า) การ์ดสื่อบอกที่นั่งที่เหลือเป็นป้าย เวลาและสถานที่เป็นบรรทัดใต้ชื่อ ลูกศรกลมคือปุ่มลงทะเบียน บล็อกไม่ส่งอะไรออกไป หน้าต่อบริการเองเมื่อรับ ctaClicked',
    snippet: `<app-spotlight-events [items]="events" [(active)]="eventId" (ctaClicked)="register($event)" />`,
  },
  {
    id: 'notices',
    title: 'ประกาศ',
    description:
      'ประกาศที่ปักหมุดขึ้นก่อน แล้วเรียงใหม่ไปเก่า แต่ละแถวมีป้ายหมวด ป้ายปักหมุดพร้อมข้อความ และจุดกับตัวหนาสำหรับที่ยังไม่อ่าน (มีข้อความ "ยังไม่ได้อ่าน" ให้โปรแกรมอ่านหน้าจอ) การ์ดสื่อแสดงวันที่เผยแพร่ กดลูกศรเพื่ออ่านประกาศแล้วจะนับเป็นอ่านแล้ว',
    snippet: `<app-spotlight-notices [items]="notices" [autoplayMs]="0" (ctaClicked)="read($event)" />`,
  },
  {
    id: 'compact',
    title: 'ประกาศแบบกะทัดรัด',
    description:
      'ข้อมูลชุดเดียวกับประกาศ แต่ไม่มีการ์ดสื่อและไม่เล่นอัตโนมัติ เหมาะกับแถบข้างหรือแดชบอร์ดที่แคบ ข้อที่เลือกขึ้นเป็นแถบรายละเอียดใต้รายการพร้อมปุ่มอ่านประกาศ',
    snippet: `<app-spotlight-compact [items]="notices" (ctaClicked)="read($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-spotlight-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ShowcaseCaseComponent, SpotlightStepsComponent, SpotlightEventsComponent, SpotlightNoticesComponent, SpotlightCompactComponent],
  template: `
    <div class="ui-stack sl-gallery">
      <p class="ui-lead">
        ไฮไลต์ประกาศและกิจกรรมใน <code>shared/ui/spotlight</code> มี 4 แบบ ประกอบจาก <code>app-spotlight</code> (รายการซ้าย การ์ดสื่อขวา แถบความคืบหน้า)
        เล่นต่ออัตโนมัติทุก 6 วินาที ไม่เล่นเมื่อลดการเคลื่อนไหว หรือมีรายการเดียว และมีปุ่มหยุดเล่น ปุ่ม สถานะจำลอง ด้านล่างใช้ลองดูสถานะกำลังโหลดกับรายการว่าง
        ภาพปกวาดจากไล่สีกับเม็ดเกรน (<code>ui-grain</code>) ไม่ใช้รูปจากภายนอก หน้าที่ต่อบริการจริงรับผลจาก <code>ctaClicked</code>
      </p>

      @for (c of cases; track c.id) {
        <app-showcase-case [case]="c" [lastEvent]="events()[c.id]">
          <div class="sl-modes" role="group" [attr.aria-label]="'สถานะจำลอง: ' + c.title">
            <span class="ui-eyebrow">สถานะจำลอง</span>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(loading(), c.id)" [attr.aria-pressed]="flag(loading(), c.id)" (click)="flip(loading, c.id)">กำลังโหลด</button>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(empty(), c.id)" [attr.aria-pressed]="flag(empty(), c.id)" (click)="flip(empty, c.id)">รายการว่าง</button>
          </div>

          <div class="sl-demo">
            @defer (on viewport) {
              @switch (c.id) {
                @case ('steps') {
                  <app-spotlight-steps
                    [items]="flag(empty(), 'steps') ? none : steps"
                    [loading]="flag(loading(), 'steps')"
                    [(active)]="stepId"
                    (picked)="log('steps', 'เลือกขั้นตอน ' + $event.title)"
                    (ctaClicked)="onCta('steps', $event)"
                  />
                }
                @case ('events') {
                  <app-spotlight-events
                    [items]="flag(empty(), 'events') ? none : eventItems"
                    [loading]="flag(loading(), 'events')"
                    [(active)]="eventId"
                    (picked)="log('events', 'เลือกกิจกรรม ' + $event.title)"
                    (ctaClicked)="onCta('events', $event)"
                  />
                }
                @case ('notices') {
                  <app-spotlight-notices
                    [items]="flag(empty(), 'notices') ? none : notices"
                    [loading]="flag(loading(), 'notices')"
                    [(active)]="noticeId"
                    (picked)="log('notices', 'เลือกประกาศ ' + $event.title)"
                    (ctaClicked)="onCta('notices', $event)"
                  />
                }
                @case ('compact') {
                  <div class="sl-narrow">
                    <app-spotlight-compact
                      [items]="flag(empty(), 'compact') ? none : notices"
                      [loading]="flag(loading(), 'compact')"
                      [(active)]="compactId"
                      (picked)="log('compact', 'เลือกประกาศ ' + $event.title)"
                      (ctaClicked)="onCta('compact', $event)"
                    />
                  </div>
                }
              }
            } @placeholder {
              <div class="sl-hold"></div>
            }
          </div>
        </app-showcase-case>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sl-gallery { --ui-gap: var(--space-6); }
    .sl-modes { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .sl-demo { min-width: 0; }
    .sl-narrow { max-width: 26rem; }
    .sl-hold { min-height: 16rem; }
  `,
})
export class ShowcaseSpotlightBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly steps = SPOTLIGHT_STEPS;
  protected readonly eventItems = SPOTLIGHT_EVENTS;
  protected readonly notices = SPOTLIGHT_NOTICES;
  protected readonly none: readonly SpotlightItem[] = [];

  protected readonly stepId = signal('');
  protected readonly eventId = signal('');
  protected readonly noticeId = signal('');
  protected readonly compactId = signal('');
  protected readonly events = signal<Record<string, string>>({});
  protected readonly loading = signal<Record<string, boolean>>({});
  protected readonly empty = signal<Record<string, boolean>>({});

  protected flag(map: Record<string, boolean>, id: string): boolean {
    return !!map[id];
  }

  protected flip(target: { update(fn: (value: Record<string, boolean>) => Record<string, boolean>): void }, id: string): void {
    target.update((current) => ({ ...current, [id]: !current[id] }));
  }

  protected log(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
  }

  /** What the page does with the round arrow. Here it only says so; a real page would route or call a service. */
  protected onCta(id: CaseId, item: SpotlightItem): void {
    this.log(id, `${item.ctaLabel}: ${item.mediaTitle}`);
    this.notice.info(`${item.ctaLabel}: ${item.mediaTitle}`);
  }
}
