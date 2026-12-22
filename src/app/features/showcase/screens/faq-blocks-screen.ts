import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import {
  FaqAiAskComponent,
  FaqBasicComponent,
  FaqCategoriesComponent,
  FaqColumnsComponent,
  FaqSearchTagsComponent,
  FaqSupportComponent,
  type FaqAsked,
  type FaqVote,
} from '../../../shared/ui';

interface FaqCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly FaqCase[] = [
  {
    id: 'basic',
    title: 'อะคอร์เดียนเรียบง่าย',
    description: 'ชื่อเรื่อง คำนำ และคำถามที่มีเลขกำกับ เปิดทีละข้อ ข้อที่เปิดเส้นขอบเด่นขึ้น เครื่องหมายบวกหมุนเป็นกากบาท และคำตอบคลี่ด้วยแอนิเมชันความสูง ใช้ลูกศรขึ้นลง Home และ End เลื่อนระหว่างคำถามได้',
    snippet: `<app-faq-basic [items]="faq" title="คำถามที่พบบ่อย" />`,
  },
  {
    id: 'search-tags',
    title: 'ค้นหาและแท็ก',
    description: 'ช่องค้นหากับชิปแท็กกรองรายการพร้อมกัน คำที่พิมพ์ถูกขีดสีในคำถามและคำตอบ จำนวนที่พบประกาศให้โปรแกรมอ่านหน้าจอ ไม่พบแล้วมีข้อความว่าง กด Esc ล้างคำค้น และเปิดค้างหลายข้อได้',
    snippet: `<app-faq-search-tags [items]="faq" (filtered)="onFiltered($event)" />`,
  },
  {
    id: 'categories',
    title: 'แยกตามหมวด',
    description: 'หมวดอยู่แถบข้างพร้อมจำนวนคำถาม เป็นแท็บแนวตั้งที่ใช้ลูกศรเลื่อนได้ เปลี่ยนหมวดแล้วรายการไล่เข้าใหม่ จอแคบแถบหมวดเป็นแถวเลื่อนด้านบน',
    snippet: `<app-faq-categories [items]="faq" />`,
  },
  {
    id: 'ai',
    title: 'ถามผู้ช่วย AI',
    description: 'พิมพ์คำถามด้วยภาษาของตัวเองหรือเลือกจากไอเดีย ผู้ช่วยค้นจากคำถามที่พบบ่อย แล้วพิมพ์คำตอบทีละตัวอักษร (ลดการเคลื่อนไหวแสดงทันที) พร้อมที่มาของคำตอบ กดที่มาเพื่อเปิดข้อนั้นในรายการเต็ม จับคู่ในเครื่อง ไม่เรียกบริการภายนอก',
    snippet: `<app-faq-ai-ask [items]="faq" (asked)="onAsked($event)" />`,
  },
  {
    id: 'support',
    title: 'โหวตและติดต่อทีมช่วยเหลือ',
    description: 'ใต้คำตอบถามว่ามีประโยชน์ไหม โหวตได้ครั้งเดียวต่อข้อ ปุ่มมีตัวอักษรกำกับ ท้ายรายการมีการ์ดชวนติดต่อทีมช่วยเหลือ ส่งเหตุการณ์ให้หน้าเปิดฟอร์มของตัวเอง',
    snippet: `<app-faq-support [items]="faq" (voted)="onVote($event)" (contactRequested)="openContact()" />`,
  },
  {
    id: 'columns',
    title: 'สองคอลัมน์',
    description: 'เหมาะกับคำถามสั้นจำนวนมาก คำตอบเปิดอิสระต่อกัน ปุ่มเดียวขยายหรือย่อทั้งหมด และชื่อปุ่มบอกการกระทำถัดไปเสมอ จอแคบซ้อนเป็นคอลัมน์เดียว',
    snippet: `<app-faq-columns [items]="faq" />`,
  },
];

@Component({
  selector: 'app-showcase-faq-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqBasicComponent, FaqSearchTagsComponent, FaqCategoriesComponent, FaqAiAskComponent, FaqSupportComponent, FaqColumnsComponent],
  template: `
    <div class="ui-stack fb-gallery">
      <p class="ui-lead">
        บล็อกคำถามที่พบบ่อยใน <code>shared/ui/faq</code> มี 6 แบบ ประกอบจากรายการอะคอร์เดียน <code>app-faq-list</code> ช่องค้นหา ชิปแท็ก คำตอบของผู้ช่วย AI และแถวโหวต
        ทุกแบบรับ <code>FaqItem[]</code> ทาง <code>input</code> คำตอบเปิดด้วยแอนิเมชันความสูงที่ใช้โทเคนโมชัน โหมดลดการเคลื่อนไหวปิดให้เอง
      </p>

      @for (c of cases; track c.id) {
        <section class="fb-case" [attr.aria-labelledby]="'fb-' + c.id">
          <div class="fb-meta">
            <h3 class="fb-title" [id]="'fb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="fb-demo ui-panel">
            <!-- Rows rise in when the block scrolls into view. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('basic') {
                  <app-faq-basic />
                }
                @case ('search-tags') {
                  <app-faq-search-tags (filtered)="onFiltered($event)" />
                }
                @case ('categories') {
                  <app-faq-categories />
                }
                @case ('ai') {
                  <app-faq-ai-ask (asked)="onAsked($event)" />
                }
                @case ('support') {
                  <app-faq-support (voted)="onVote($event)" (contactRequested)="onContact()" />
                }
                @case ('columns') {
                  <app-faq-columns />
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
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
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
    .fb-demo { --panel-pad: var(--space-5); min-width: 0; }
    .fb-hold { min-height: 280px; }
    .fb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .fb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseFaqBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});

  protected onFiltered(event: { query: string; tag: string; count: number }): void {
    const parts = [event.query && `ค้นหา "${event.query}"`, event.tag && `แท็ก ${event.tag}`].filter(Boolean).join(' ');
    this.log('search-tags', `${parts || 'ไม่มีตัวกรอง'} พบ ${event.count} ข้อ`);
  }

  protected onAsked(event: FaqAsked): void {
    this.log('ai', event.matched ? `ถาม "${event.question}" ตอบจาก ${event.matched} ข้อ` : `ถาม "${event.question}" ไม่พบคำตอบ`);
  }

  protected onVote(vote: FaqVote): void {
    this.log('support', `${vote.helpful ? 'มีประโยชน์' : 'ไม่ช่วย'}: ${vote.id}`);
  }

  protected onContact(): void {
    this.log('support', 'กดติดต่อทีมช่วยเหลือ');
    this.notice.info('ตัวอย่าง: หน้าจริงเปิดฟอร์มติดต่อทีมช่วยเหลือ');
  }

  private log(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
  }
}
