import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  PROMPT_SAVED,
  PROMPT_TOPICS,
  PROMPT_COMPACT,
  PROMPT_VISUAL,
  PromptCardCompactComponent,
  PromptCardSavedComponent,
  PromptCardTopicsComponent,
  PromptCardVisualComponent,
  type PromptCardItem,
  type PromptSavedChange,
} from '../../../shared/ui';

type CaseId = 'topics' | 'saved' | 'compact' | 'visual';

interface PromptCase {
  id: CaseId;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly PromptCase[] = [
  {
    id: 'topics',
    title: 'การ์ดเลือกประเภทเนื้อหา',
    description:
      'การ์ดใหญ่ที่มีไอคอน ชื่อ และลูกศรบอกว่าไปต่อขั้นถัดไป การ์ดเป็นปุ่มเดียวที่มี aria-pressed กดแล้วเลือก (มีป้ายเลือกแล้วกำกับ ไม่ใช้สีอย่างเดียว) และส่งผลทาง picked กดซ้ำเพื่อยกเลิก ใช้ Tab เลื่อนระหว่างการ์ด Enter หรือ Space เลือก',
    snippet: `<app-prompt-card-topics [(selected)]="kind" (picked)="next($event)" />`,
  },
  {
    id: 'saved',
    title: 'การ์ดพรอมต์ที่บันทึกไว้',
    description:
      'ชื่อ ข้อความย่อสามบรรทัด ไอคอนบุ๊กมาร์กที่สลับได้ และจำนวนครั้งที่ใช้ กด ใช้พรอมต์นี้ เพื่อนับเพิ่มและส่งผลทาง used ช่องค้นหากับชิป เฉพาะที่บันทึกไว้ กรองรายการ มีบรรทัดบอกจำนวนที่แสดงและข้อความเมื่อไม่พบ',
    snippet: `<app-prompt-card-saved [(prompts)]="prompts" (used)="run($event)" (savedChange)="onSaved($event)" />`,
  },
  {
    id: 'compact',
    title: 'การ์ดพรอมต์แบบกะทัดรัด',
    description:
      'ไอคอน ชื่อ และคำอธิบายหนึ่งบรรทัดในการ์ดเล็ก ใช้เป็นตัวเลือกบทบาทของ AI แต่ละใบเป็นปุ่มวิทยุ ใช้ Tab เข้ากลุ่มแล้วลูกศรเลื่อนตัวเลือก ใบที่เลือกมีกรอบและป้ายเลือกแล้ว เอาเมาส์ชี้เพื่อดูข้อความเต็ม',
    snippet: `<app-prompt-card-compact [(selected)]="role" (picked)="setRole($event)" />`,
  },
  {
    id: 'visual',
    title: 'การ์ดพรอมต์พร้อมภาพปก',
    description:
      'พื้นที่ภาพปกวาดจากสีกับไอคอน (ไม่มีรูปจากภายนอก) ตามด้วยชื่อ ข้อความย่อ และปุ่ม ใช้พรอมต์นี้ กับ คัดลอก การคัดลอกแจ้งผลทั้งสำเร็จและไม่สำเร็จ ไอคอนเป็นเครื่องหมายถูกชั่วครู่',
    snippet: `<app-prompt-card-visual [items]="prompts" (used)="run($event)" (copied)="onCopied($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-ai-prompt-card-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PromptCardTopicsComponent, PromptCardSavedComponent, PromptCardCompactComponent, PromptCardVisualComponent],
  template: `
    <div class="ui-stack pc-gallery">
      <p class="ui-lead">
        การ์ดพรอมต์ AI ใน <code>shared/ui/ai-prompt-card</code> มี 4 แบบ ประกอบจาก <code>app-prompt-card</code> (พื้นผิวการ์ด) กับ <code>app-prompt-card-grid</code>
        (คอลัมน์ ข้อความว่าง และตัวหน่วงโหลด) ทุกแบบรับ <code>loading</code> และ <code>disabled</code> ปุ่ม สถานะจำลอง ด้านล่างใช้ลองดูสถานะเหล่านั้น
        ทั้งหมดทำงานในเบราว์เซอร์ ไม่มีข้อมูลออกไปไหน หน้าที่ต่อบริการจริงรับผลจาก <code>picked</code> <code>used</code> และ <code>copied</code>
      </p>

      @for (c of cases; track c.id) {
        <section class="pc-case" [attr.aria-labelledby]="'pc-' + c.id">
          <div class="pc-meta">
            <h3 class="pc-title" [id]="'pc-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="pc-modes" role="group" [attr.aria-label]="'สถานะจำลอง: ' + c.title">
            <span class="ui-eyebrow">สถานะจำลอง</span>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(loading(), c.id)" [attr.aria-pressed]="flag(loading(), c.id)" (click)="flip(loading, c.id)">กำลังโหลด</button>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(empty(), c.id)" [attr.aria-pressed]="flag(empty(), c.id)" (click)="flip(empty, c.id)">รายการว่าง</button>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(locked(), c.id)" [attr.aria-pressed]="flag(locked(), c.id)" (click)="flip(locked, c.id)">ปิดใช้งาน</button>
          </div>

          <div class="pc-demo">
            @defer (on viewport) {
              @switch (c.id) {
                @case ('topics') {
                  <app-prompt-card-topics
                    [items]="flag(empty(), 'topics') ? none : topics"
                    [loading]="flag(loading(), 'topics')"
                    [disabled]="flag(locked(), 'topics')"
                    [(selected)]="kind"
                    (picked)="log('topics', 'เลือกประเภท ' + $event.title)"
                  />
                }
                @case ('saved') {
                  <app-prompt-card-saved
                    [prompts]="flag(empty(), 'saved') ? none : saved()"
                    [loading]="flag(loading(), 'saved')"
                    [disabled]="flag(locked(), 'saved')"
                    (promptsChange)="saved.set($event)"
                    (used)="log('saved', 'ใช้พรอมต์ ' + $event.title + ' (รวม ' + $event.uses + ' ครั้ง)')"
                    (savedChange)="onSaved($event)"
                  />
                }
                @case ('compact') {
                  <app-prompt-card-compact
                    [items]="flag(empty(), 'compact') ? none : compact"
                    [loading]="flag(loading(), 'compact')"
                    [disabled]="flag(locked(), 'compact')"
                    [(selected)]="role"
                    (picked)="log('compact', 'เลือกบทบาท ' + $event.title)"
                  />
                }
                @case ('visual') {
                  <app-prompt-card-visual
                    [items]="flag(empty(), 'visual') ? none : visual"
                    [loading]="flag(loading(), 'visual')"
                    [disabled]="flag(locked(), 'visual')"
                    (used)="log('visual', 'ใช้พรอมต์ ' + $event.title)"
                    (copied)="log('visual', 'คัดลอกพรอมต์ ' + $event.title)"
                  />
                }
              }
            } @placeholder {
              <div class="pc-hold"></div>
            }
          </div>

          <p class="pc-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="pc-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pc-gallery { --ui-gap: var(--space-6); }
    .pc-case { display: grid; gap: var(--space-2); min-width: 0; }
    .pc-meta { display: grid; gap: var(--space-0-5); }
    .pc-title { margin: 0; font-size: var(--text-lg); }
    .pc-modes { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .pc-demo { min-width: 0; }
    .pc-hold { min-height: 10rem; }
    .pc-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
    .pc-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseAiPromptCardBlocksScreen {
  protected readonly cases = CASES;
  protected readonly topics = PROMPT_TOPICS;
  protected readonly compact = PROMPT_COMPACT;
  protected readonly visual = PROMPT_VISUAL;
  protected readonly none: readonly PromptCardItem[] = [];

  protected readonly kind = signal('');
  protected readonly role = signal('');
  protected readonly saved = signal<readonly PromptCardItem[]>(PROMPT_SAVED);
  protected readonly events = signal<Record<string, string>>({});
  protected readonly loading = signal<Record<string, boolean>>({});
  protected readonly empty = signal<Record<string, boolean>>({});
  protected readonly locked = signal<Record<string, boolean>>({});
  protected readonly savedTotal = computed(() => this.saved().filter((p) => p.saved).length);

  protected flag(map: Record<string, boolean>, id: string): boolean {
    return !!map[id];
  }

  protected flip(target: { update(fn: (value: Record<string, boolean>) => Record<string, boolean>): void }, id: string): void {
    target.update((current) => ({ ...current, [id]: !current[id] }));
  }

  protected log(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
  }

  protected onSaved(change: PromptSavedChange): void {
    this.log('saved', `${change.saved ? 'บันทึก' : 'เลิกบันทึก'}พรอมต์ ${change.item.title} (บันทึกไว้ ${this.savedTotal()} รายการ)`);
  }
}
