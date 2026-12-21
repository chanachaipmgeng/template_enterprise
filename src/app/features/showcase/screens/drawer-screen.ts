import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { type ButtonPropsModel } from '@syncfusion/ej2-popups';
import { type InPlaceEditorModel } from '@syncfusion/ej2-angular-inplace-editor';
import { SfBarcodeComponent } from '../../../shared/sf/sf-barcode/sf-barcode';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfDialogComponent } from '../../../shared/sf/sf-dialog/sf-dialog';
import { SfInPlaceEditorComponent, type SfInPlaceValue } from '../../../shared/sf/sf-in-place-editor/sf-in-place-editor';
import { DetailDrawerComponent } from '../../../shared/ui/detail-drawer/detail-drawer';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { BOARD_ITEMS } from '../fixtures';

@Component({
  selector: 'app-showcase-drawer-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    DetailDrawerComponent,
    SfDialogComponent,
    SfBarcodeComponent,
    SfInPlaceEditorComponent,
    SfButtonComponent,
  ],
  template: `
    <div class="stack">
      <app-section-card title="คำขอในมือ" subtitle="เปิดรายละเอียดเพื่อดูรหัส แก้ชื่อกับบันทึก แล้วเปิดหน้าต่างสรุป">
        <p class="fine">กำลังดู «{{ title() }}» · {{ owner() }} · {{ note() }}</p>
        <div class="request-list">
          @for (item of requests; track item.id) {
            <div class="request-row" [class.is-on]="requestId() === item.id">
              <div>
                <strong>{{ item.title }}</strong>
                <p class="fine">{{ item.id }} · {{ item.owner }} · {{ item.note }}</p>
              </div>
              <div class="request-actions">
                <app-sf-button
                  content="เปิดรายละเอียด"
                  variant="primary"
                  size="small"
                  [stateMotion]="true"
                  (clicked)="openDetail(item.id)"
                />
                <app-sf-button
                  content="สรุป"
                  variant="outline"
                  size="small"
                  [stateMotion]="true"
                  (clicked)="openSummary(item.id)"
                />
              </div>
            </div>
          }
        </div>
      </app-section-card>
    </div>

    <app-detail-drawer
      [open]="drawerOpen()"
      [title]="title()"
      [subtitle]="owner() + ' · ' + requestId()"
      width="440px"
      (closed)="drawerOpen.set(false)"
    >
      @for (stamp of [requestId()]; track stamp) {
        <p class="fine">รหัสคำขอ</p>
        <app-sf-barcode
          [value]="requestId()"
          [text]="requestId()"
          type="Code128"
          width="200px"
          height="84px"
          motion="none"
        />
        <p class="fine">ชื่อ — คลิกเพื่อแก้</p>
        <app-sf-in-place-editor
          [value]="title()"
          name="RequestTitle"
          mode="Inline"
          type="Text"
          emptyText="ว่าง"
          [model]="titleModel"
          (valueChange)="onTitle($event)"
          (saved)="onTitle($event)"
        />
        <p class="fine">บันทึก — คลิกเพื่อแก้</p>
        <app-sf-in-place-editor
          [value]="note()"
          name="RequestNote"
          mode="Inline"
          type="Text"
          emptyText="ว่าง"
          [model]="noteModel"
          (valueChange)="onNote($event)"
          (saved)="onNote($event)"
        />
      }
      <div footer>
        <app-sf-button content="ดูสรุป" variant="primary" [stateMotion]="true" (clicked)="summaryOpen.set(true)" />
        <app-sf-button content="ปิด" variant="outline" [stateMotion]="true" (clicked)="drawerOpen.set(false)" />
      </div>
    </app-detail-drawer>

    <app-sf-dialog
      header="สรุปคำขอ"
      width="420px"
      [visible]="summaryOpen()"
      [buttons]="summaryButtons"
      (closed)="summaryOpen.set(false)"
    >
      <p class="summary-title">{{ title() }}</p>
      <p class="fine">รหัส {{ requestId() }} · ผู้ดูแล {{ owner() }}</p>
      <p class="summary-note">{{ note() }}</p>
    </app-sf-dialog>
  `,
  styles: `
    .stack { display: grid; gap: var(--space-3-5); min-width: 0; }
    .request-list { display: grid; gap: var(--space-2); margin-top: var(--space-3); }
    .request-row {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      align-items: center;
      padding: var(--space-2-5) var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
    }
    .request-row.is-on { box-shadow: inset 0 0 0 1px var(--color-sf-primary, var(--primary)); }
    .request-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .summary-title { margin: 0; font-weight: 700; }
    .summary-note { margin: var(--space-2) 0 0; }
    @media (max-width: 800px) {
      .request-row { flex-direction: column; align-items: stretch; }
    }
  `,
})
export class ShowcaseDrawerScreen {
  protected readonly requests = BOARD_ITEMS;
  protected readonly requestId = signal<string>(BOARD_ITEMS[0].id);
  protected readonly title = signal<string>(BOARD_ITEMS[0].title);
  protected readonly note = signal<string>(BOARD_ITEMS[0].note);
  protected readonly drawerOpen = signal(false);
  protected readonly summaryOpen = signal(false);
  protected readonly titleModel: InPlaceEditorModel['model'] = { placeholder: 'ชื่อคำขอ' };
  protected readonly noteModel: InPlaceEditorModel['model'] = { placeholder: 'บันทึกสั้น ๆ' };
  protected readonly owner = computed(
    () => this.requests.find((item) => item.id === this.requestId())?.owner ?? '',
  );
  protected readonly summaryButtons: ButtonPropsModel[] = [
    { buttonModel: { content: 'ปิด', isPrimary: true }, click: () => this.summaryOpen.set(false) },
  ];

  protected openDetail(id: string): void {
    this.select(id);
    this.drawerOpen.set(true);
  }

  protected openSummary(id: string): void {
    this.select(id);
    this.summaryOpen.set(true);
  }

  protected onTitle(value: SfInPlaceValue): void {
    if (typeof value === 'string') this.title.set(value);
  }

  protected onNote(value: SfInPlaceValue): void {
    if (typeof value === 'string') this.note.set(value);
  }

  private select(id: string): void {
    if (id === this.requestId()) return;
    const item = this.requests.find((row) => row.id === id);
    if (!item) return;
    this.requestId.set(item.id);
    this.title.set(item.title);
    this.note.set(item.note);
  }
}
