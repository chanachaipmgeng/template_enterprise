import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ShellNotice } from '../../core/shell-notice';
import { ViewportService } from '../../core/viewport.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfDialogComponent } from '../../shared/sf/sf-dialog/sf-dialog';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../shared/sf/sf-grid/sf-grid';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { statusToneMap } from '../../shared/ui/badge';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog';
import { DateThaiPipe } from '../../shared/ui/date-format';
import { DetailDrawerComponent } from '../../shared/ui/detail-drawer/detail-drawer';
import { FilterChipOption, FilterChipsComponent } from '../../shared/ui/filter-chips/filter-chips';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { RecordRow, RecordsStore } from './data';

@Component({
  selector: 'app-records-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    FilterChipsComponent,
    SfGridComponent,
    SfDialogComponent,
    SfTextboxComponent,
    SfButtonComponent,
    FormFieldComponent,
    ConfirmDialogComponent,
    StatusBadgeComponent,
    DetailDrawerComponent,
    DateThaiPipe,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head title="รายการ" description="ตารางตัวอย่างพร้อมตัวกรอง รายละเอียด และฟอร์มสร้าง" breadcrumb="พื้นที่ทำงาน">
          <app-sf-button content="สร้างรายการ" variant="success" [stateMotion]="true" (clicked)="createOpen.set(true)" />
        </app-page-head>
      </div>
      <div tabs>
        <app-filter-chips [options]="chips()" [value]="store.query().status ?? 'ทั้งหมด'" (valueChange)="store.setStatus($event)" />
      </div>
      <div main>
        <app-sf-grid
          [data]="store.filtered()"
          [columns]="columns"
          [options]="gridOptions"
          (rowSelected)="openRow($event)"
        />
      </div>
    </app-page-workspace>

    <app-detail-drawer
      [open]="drawerOpen()"
      [title]="selected()?.title || 'รายละเอียด'"
      [subtitle]="drawerSubtitle()"
      [width]="viewport.isMobile() ? '100%' : '560px'"
      (close)="drawerOpen.set(false)"
    >
      @if (selected(); as row) {
        <p class="fine">อัปเดต {{ row.updatedOn | dateThai:true }}</p>
        <app-status-badge [label]="row.status" [value]="row.status" [toneMap]="toneMap" />
        <p>ความคืบหน้า {{ row.progress }}% · {{ row.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}</p>
        <p>รายละเอียดตัวอย่างของรายการนี้ เปิดจากแถวในตาราง</p>
      }
      <div footer>
        <app-sf-button content="ลบรายการ" variant="danger" cssClass="e-outline" [stateMotion]="true" (clicked)="confirmOpen.set(true)" />
      </div>
    </app-detail-drawer>

    <app-sf-dialog header="สร้างรายการ" width="520px" [visible]="createOpen()" (closed)="createOpen.set(false)">
      <app-form-field label="ชื่อรายการ">
        <app-sf-textbox [value]="draftTitle()" placeholder="ชื่อรายการ" (valueChange)="draftTitle.set($event)" />
      </app-form-field>
      <div class="dialog-actions">
        <app-sf-button content="ยกเลิก" [stateMotion]="true" (clicked)="createOpen.set(false)" />
        <app-sf-button content="บันทึก" variant="primary" [stateMotion]="true" (clicked)="saveDraft()" />
      </div>
    </app-sf-dialog>

    <app-confirm-dialog
      [visible]="confirmOpen()"
      title="ลบรายการ"
      message="ต้องการลบรายการนี้หรือไม่"
      confirmLabel="ลบ"
      (cancelled)="confirmOpen.set(false)"
      (confirmed)="removeSelected()"
    />
  `,
  styles: `
    .dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  `,
})
export class RecordsPage {
  protected readonly store = inject(RecordsStore);
  protected readonly viewport = inject(ViewportService);
  private readonly notice = inject(ShellNotice);
  protected readonly toneMap = statusToneMap;
  protected readonly drawerOpen = signal(false);
  protected readonly createOpen = signal(false);
  protected readonly confirmOpen = signal(false);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly draftTitle = signal('');

  protected readonly columns: SfGridColumn[] = [
    { field: 'code', headerText: 'รหัส', width: 120, isPrimaryKey: true, cellType: 'code' },
    { field: 'title', headerText: 'ชื่อรายการ', width: 260, cellType: 'title-sub', subtitleField: 'owner' },
    { field: 'status', headerText: 'สถานะ', width: 120, cellType: 'badge', toneMap: statusToneMap },
    { field: 'progress', headerText: 'ความคืบหน้า', width: 150, cellType: 'progress', suffix: '%' },
    { field: 'updatedOn', headerText: 'อัปเดต', width: 140, cellType: 'datetime' },
    { field: 'active', headerText: 'ใช้งาน', width: 110, cellType: 'boolean', trueLabel: 'เปิด', falseLabel: 'ปิด' },
    { field: 'docUrl', headerText: 'เอกสาร', width: 120, cellType: 'link', linkLabel: 'เปิดเอกสาร' },
  ];

  protected readonly gridOptions = listGridOptions({
    id: 'records-grid',
    pageSize: 8,
    search: true,
    autoFreezeDesktop: 1,
    excelExport: true,
    csvExport: true,
    columnChooser: true,
    exportFileName: 'records',
  });

  protected readonly chips = computed<FilterChipOption[]>(() => {
    const rows = this.store.all();
    const count = (status: string) => rows.filter((row) => row.status === status).length;
    return [
      { id: 'ทั้งหมด', label: 'ทั้งหมด', count: rows.length },
      { id: 'ร่าง', label: 'ร่าง', count: count('ร่าง') },
      { id: 'กำลังทำ', label: 'กำลังทำ', count: count('กำลังทำ') },
      { id: 'รอตรวจ', label: 'รอตรวจ', count: count('รอตรวจ') },
      { id: 'เสร็จ', label: 'เสร็จ', count: count('เสร็จ') },
      { id: 'ระงับ', label: 'ระงับ', count: count('ระงับ') },
    ];
  });

  protected readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.store.byId(id) : undefined;
  });

  protected readonly drawerSubtitle = computed(() => {
    const row = this.selected();
    return row ? `${row.code} · ${row.owner}` : '';
  });

  protected openRow(event: { data?: object }): void {
    const row = event.data as RecordRow | undefined;
    if (!row?.id) return;
    this.selectedId.set(row.id);
    this.drawerOpen.set(true);
  }

  protected saveDraft(): void {
    const title = this.draftTitle().trim();
    if (!title) {
      this.notice.warning('กรอกชื่อรายการก่อนบันทึก');
      return;
    }
    this.store.add({
      code: `ES-${1100 + this.store.all().length}`,
      title,
      owner: 'ผู้ใช้เดโม',
      status: 'ร่าง',
      progress: 0,
      active: true,
      updatedOn: '2026-12-11',
    });
    this.draftTitle.set('');
    this.createOpen.set(false);
    this.notice.success('บันทึกรายการแล้ว');
  }

  protected removeSelected(): void {
    const id = this.selectedId();
    if (id) this.store.remove(id);
    this.confirmOpen.set(false);
    this.drawerOpen.set(false);
    this.notice.success('ลบรายการแล้ว');
  }
}
