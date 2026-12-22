import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import {
  BUDGET_SAMPLE_BASE,
  BUDGET_SAMPLE_ITEMS,
  BreakdownActionComponent,
  BreakdownPanelComponent,
  BudgetBoardComponent,
  ToggleCardComponent,
  ToggleCardGridComponent,
  formatAdd,
  toggleSelected,
  type ToggleCardChange,
} from '../../../shared/ui';
import { ShowcaseCaseComponent, type ShowcaseCase } from '../shared/showcase-case';

type CaseId = 'cards' | 'panel' | 'board';

interface BudgetCase extends ShowcaseCase {
  id: CaseId;
}

const CASES: readonly BudgetCase[] = [
  {
    id: 'cards',
    title: 'การ์ดเลือก',
    description:
      'การ์ดสีพาสเทลที่สลับเลือกได้ทีละใบ มีไอคอน เครื่องหมายถูกหรือบวก ชื่อ คำอธิบาย และราคา เป็นปุ่ม aria-pressed กดได้ด้วยเมาส์ Tab Space และ Enter และมีข้อความ "เลือกแล้ว" หรือ "ไม่ได้เลือก" ให้โปรแกรมอ่านหน้าจอ ใบที่เลือกมีกรอบหนาและเครื่องหมายถูก จึงไม่ใช้สีอย่างเดียว การ์ดเป็นแบบควบคุมจากหน้า (รับ selected ส่ง toggled) ลองสลับแบบกะทัดรัดกับสถานะโหลด',
    snippet: `<app-toggle-card-grid label="หมวดงบประมาณ">
  @for (item of items; track item.id; let i = $index) {
    <app-toggle-card [itemId]="item.id" [label]="item.label" [description]="item.description"
      [value]="'+฿' + item.amount" [icon]="item.icon" [tone]="item.tone" [index]="i"
      [selected]="picked().has(item.id)" (toggled)="toggle($event)" />
  }
</app-toggle-card-grid>`,
  },
  {
    id: 'panel',
    title: 'แผงสรุปงบ',
    description:
      'แผงสีเข้มที่เป็นสีเข้มทั้งโหมดสว่างและมืด แสดงยอดรวมตัวเลขใหญ่ที่นับขึ้นและเด้งเบาๆ เมื่อเปลี่ยน แถบแบ่งสัดส่วนที่ยืดหดตามราคา และรายการทุกหมวด (ที่ไม่ได้เลือกจางลงพร้อมขีดและข้อความ "ไม่ได้เลือก") ค่าพื้นฐานอยู่บนสุดและนับเสมอ ยอดรวมที่อ่านออกเสียงเป็นข้อความสุดท้ายเมื่อค่านิ่งแล้ว ไม่อ่านทุกตัวเลขระหว่างนับ ปุ่มด้านล่างใส่ใน slot panelAction',
    snippet: `<app-breakdown-panel [lines]="items" [selected]="picked()" [base]="base">
  <app-breakdown-action panelAction label="เริ่มสร้าง" (pressed)="start()" />
  <p panelNote>ตัวเลขประกอบการตัดสินใจเท่านั้น</p>
</app-breakdown-panel>`,
  },
  {
    id: 'board',
    title: 'บอร์ดเลือกและสรุปงบ',
    description:
      'การ์ดเลือกกับแผงสรุปในบล็อกเดียว (app-budget-board) กดการ์ดแล้วยอดรวม ตัวนับ แถบ และรายการเปลี่ยนพร้อมกัน เมื่อกล่องกว้างอย่างน้อย 44rem แผงอยู่ข้างการ์ด ต่ำกว่านั้นซ้อนใต้การ์ด ปุ่มเลือกทั้งหมดอยู่ใน slot boardTools ส่วนปุ่มหลักกับหมายเหตุอยู่ใน boardAction กับ boardNote หน้าแดชบอร์ด /dashboard ใช้บล็อกนี้',
    snippet: `<app-budget-board [items]="items" [base]="base" [(selected)]="picked" heading="สร้างงบของคุณ" subheading="เลือกสิ่งที่ต้องการ">
  <app-breakdown-action boardAction label="เริ่มสร้าง" (pressed)="start()" />
  <p boardNote>ตัวเลขประกอบการตัดสินใจเท่านั้น</p>
</app-budget-board>`,
  },
];

@Component({
  selector: 'app-showcase-budget-board-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ShowcaseCaseComponent,
    ToggleCardComponent,
    ToggleCardGridComponent,
    BreakdownPanelComponent,
    BreakdownActionComponent,
    BudgetBoardComponent,
  ],
  template: `
    <div class="ui-stack bb-gallery">
      <p class="ui-lead">
        การ์ดเลือกและสรุปงบใน <code>shared/ui/budget-board</code> มี 3 บล็อก ได้แก่ <code>app-toggle-card</code> (กับ <code>app-toggle-card-grid</code>)
        <code>app-breakdown-panel</code> และ <code>app-budget-board</code> ที่รวมสองอย่างเข้าด้วยกัน ปุ่ม สถานะจำลอง ด้านล่างใช้ลองดูสถานะกำลังโหลดและยังไม่ได้เลือกอะไรเลย
        ทุกอย่างวาดจากโทเคนกับไอคอนในเครื่อง ไม่ใช้รูปจากภายนอก และไม่ส่งอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงรับผลจาก <code>toggled</code> หรือ <code>[(selected)]</code>
      </p>

      @for (c of cases; track c.id) {
        <app-showcase-case [case]="c" [lastEvent]="events()[c.id]" [panel]="true">
          <div class="bb-modes" role="group" [attr.aria-label]="'สถานะจำลอง: ' + c.title">
            <span class="ui-eyebrow">สถานะจำลอง</span>
            <button type="button" class="ui-chip ui-press" [class.is-active]="flag(loading(), c.id)" [attr.aria-pressed]="flag(loading(), c.id)" (click)="flip(loading, c.id)">กำลังโหลด</button>
            <button type="button" class="ui-chip ui-press" [class.is-active]="isEmpty(c.id)" [attr.aria-pressed]="isEmpty(c.id)" (click)="toggleEmpty(c.id)">ยังไม่ได้เลือก</button>
            @if (c.id === 'cards') {
              <button type="button" class="ui-chip ui-press" [class.is-active]="compact()" [attr.aria-pressed]="compact()" (click)="compact.set(!compact())">แบบกะทัดรัด</button>
            }
          </div>

          <div class="bb-demo">
            @defer (on viewport) {
              @switch (c.id) {
                @case ('cards') {
                  <app-toggle-card-grid label="หมวดงบประมาณ" [loading]="flag(loading(), 'cards')" [count]="items.length" [min]="compact() ? '18rem' : '12rem'">
                    @for (item of items; track item.id; let i = $index) {
                      <app-toggle-card
                        [itemId]="item.id"
                        [label]="item.label"
                        [description]="item.description"
                        [value]="add(item.amount)"
                        [icon]="item.icon"
                        [tone]="item.tone"
                        [compact]="compact()"
                        [index]="i"
                        [selected]="cardsPicked().has(item.id)"
                        (toggled)="onCard($event)"
                      />
                    }
                  </app-toggle-card-grid>
                }
                @case ('panel') {
                  <div class="bb-panel-row">
                    <div class="bb-chips" role="group" aria-label="เลือกโมดูลที่นับในแผง">
                      @for (item of items; track item.id) {
                        <button type="button" class="ui-chip ui-press" [class.is-active]="panelPicked().has(item.id)" [attr.aria-pressed]="panelPicked().has(item.id)" (click)="onPanelChip(item.id)">{{ item.label }}</button>
                      }
                    </div>
                    <app-breakdown-panel [lines]="items" [selected]="panelPicked()" [base]="base" [loading]="flag(loading(), 'panel')" unit="โมดูล">
                      <app-breakdown-action panelAction label="เริ่มสร้างเลย" [disabled]="panelPicked().size === 0" (pressed)="start('panel')" />
                      <p panelNote>ตัวเลขตัวอย่างเพื่อประกอบการตัดสินใจ ไม่ใช่ราคาจริง</p>
                    </app-breakdown-panel>
                  </div>
                }
                @case ('board') {
                  <app-budget-board
                    [items]="items"
                    [base]="base"
                    [selected]="boardPicked()"
                    (selectedChange)="onBoard($event)"
                    heading="สร้างงบของคุณ"
                    subheading="เลือกสิ่งที่ต้องการ แล้วดูยอดรวมเปลี่ยนทันที"
                    unit="โมดูล"
                    [loading]="flag(loading(), 'board')"
                  >
                    <div boardTools>
                      <button type="button" class="e-btn e-flat ui-press" (click)="boardAll()">เลือกทั้งหมด</button>
                    </div>
                    <app-breakdown-action boardAction label="เริ่มสร้างเลย" [disabled]="boardPicked().size === 0" (pressed)="start('board')" />
                    <p boardNote>ตัวเลขตัวอย่างเพื่อประกอบการตัดสินใจ ไม่ใช่ราคาจริง</p>
                  </app-budget-board>
                }
              }
            } @placeholder {
              <div class="bb-hold"></div>
            }
          </div>
        </app-showcase-case>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .bb-gallery { --ui-gap: var(--space-6); }
    .bb-modes { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .bb-demo { min-width: 0; }
    .bb-hold { min-height: 16rem; }
    .bb-panel-row { display: grid; gap: var(--space-3); max-width: 28rem; }
    .bb-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  `,
})
export class ShowcaseBudgetBoardBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly items = BUDGET_SAMPLE_ITEMS;
  protected readonly base = BUDGET_SAMPLE_BASE;

  protected readonly cardsPicked = signal<ReadonlySet<string>>(new Set(['pages', 'motion']));
  protected readonly panelPicked = signal<ReadonlySet<string>>(new Set(['pages', 'motion']));
  protected readonly boardPicked = signal<ReadonlySet<string>>(new Set(['pages', 'motion']));
  protected readonly compact = signal(false);
  protected readonly events = signal<Record<string, string>>({});
  protected readonly loading = signal<Record<string, boolean>>({});

  private readonly picked = computed<Record<CaseId, ReadonlySet<string>>>(() => ({
    cards: this.cardsPicked(),
    panel: this.panelPicked(),
    board: this.boardPicked(),
  }));

  protected flag(map: Record<string, boolean>, id: string): boolean {
    return !!map[id];
  }

  protected flip(target: { update(fn: (value: Record<string, boolean>) => Record<string, boolean>): void }, id: string): void {
    target.update((current) => ({ ...current, [id]: !current[id] }));
  }

  protected add(amount: number): string {
    return formatAdd(amount);
  }

  protected isEmpty(id: CaseId): boolean {
    return this.picked()[id].size === 0;
  }

  /** "ยังไม่ได้เลือก" empties the selection; pressing it again brings the first two modules back. */
  protected toggleEmpty(id: CaseId): void {
    const next = this.isEmpty(id) ? new Set(['pages', 'motion']) : new Set<string>();
    this.setPicked(id, next);
    this.log(id, next.size === 0 ? 'ไม่ได้เลือกโมดูลใดเลย' : 'เลือก 2 โมดูล');
  }

  protected onCard(change: ToggleCardChange): void {
    const item = this.items.find((entry) => entry.id === change.id);
    this.cardsPicked.update((current) => toggleSelected(current, change.id));
    this.log('cards', `${change.selected ? 'เลือก' : 'ยกเลิก'} ${item?.label ?? change.id}`);
  }

  protected onPanelChip(id: string): void {
    this.panelPicked.update((current) => toggleSelected(current, id));
    this.log('panel', `สลับ ${this.items.find((entry) => entry.id === id)?.label ?? id}`);
  }

  protected onBoard(next: ReadonlySet<string>): void {
    this.boardPicked.set(next);
    this.log('board', `เลือกแล้ว ${next.size} จาก ${this.items.length} โมดูล`);
  }

  protected boardAll(): void {
    this.onBoard(new Set(this.items.map((item) => item.id)));
  }

  protected start(id: CaseId): void {
    const count = this.picked()[id].size;
    this.log(id, `กดปุ่มหลัก (เลือก ${count} โมดูล)`);
    this.notice.info(`เริ่มสร้างด้วย ${count} โมดูล`);
  }

  private setPicked(id: CaseId, next: ReadonlySet<string>): void {
    if (id === 'cards') this.cardsPicked.set(next);
    else if (id === 'panel') this.panelPicked.set(next);
    else this.boardPicked.set(next);
  }

  private log(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
  }
}
