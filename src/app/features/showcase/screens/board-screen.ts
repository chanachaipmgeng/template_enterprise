import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfFabComponent } from '../../../shared/sf/sf-fab/sf-fab';
import { SfKanbanComponent } from '../../../shared/sf/sf-kanban/sf-kanban';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { KANBAN_CARDS, KANBAN_COLUMNS } from '../fixtures';

@Component({
  selector: 'app-showcase-board-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionCardComponent, SfKanbanComponent, SfFabComponent],
  template: `
    <div class="stack">
      <app-section-card title="กระดานงาน" subtitle="ลากการ์ดระหว่างคอลัมน์ แล้วกดปุ่มลอยเพื่อจำลองการ์ดใหม่">
        <p class="fine">{{ note() }}</p>
        <div class="board">
          <app-sf-kanban [columns]="columns" [cards]="cards" height="400px" />
          <div class="fab-layer" (click)="addCard($event)">
            <app-sf-fab content="เพิ่มการ์ด" iconCss="e-icons e-plus" position="BottomRight" />
          </div>
        </div>
      </app-section-card>
    </div>
  `,
  styles: `
    .stack { display: grid; gap: 14px; min-width: 0; }
    .board { position: relative; margin-top: 12px; }
    .fab-layer {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      z-index: 2;
      height: 9rem;
      pointer-events: none;
    }
    .fab-layer ::ng-deep .e-fab { pointer-events: auto; }
  `,
})
export class ShowcaseBoardScreen {
  protected readonly columns = KANBAN_COLUMNS;
  protected readonly cards = KANBAN_CARDS;
  protected readonly note = signal('กด «เพิ่มการ์ด» มุมขวาล่างเพื่อจำลองงานใหม่ กระดานยังเป็นชุดตัวอย่าง');
  private additions = 0;

  protected addCard(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest('.e-fab')) return;
    this.additions += 1;
    this.note.set(`ขอเพิ่มการ์ดแล้ว ${this.additions} ครั้ง — กระดานยังแสดง ${this.cards.length} ใบจากชุดตัวอย่าง`);
  }
}
