import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { exportCsv } from '../../core/file-download';
import { HasRoleDirective } from '../../core/has-role.directive';
import { SessionService } from '../../core/session';
import { ShellNotice } from '../../core/shell-notice';
import { ViewportService } from '../../core/viewport.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfDialogComponent } from '../../shared/sf/sf-dialog/sf-dialog';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../shared/sf/sf-grid/sf-grid';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { statusToneMap } from '../../shared/ui/badge';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog';
import { DateThaiPipe } from '../../shared/ui/date-format';
import { StaggerDirective } from '../../shared/motion/stagger.directive';
import { DetailDrawerComponent } from '../../shared/ui/detail-drawer/detail-drawer';
import { FilterChipOption, FilterChipsComponent } from '../../shared/ui/filter-chips/filter-chips';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageStatusComponent } from '../../shared/ui/page-status/page-status';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { RecordRow, RecordsStore } from './data';

@Component({
  selector: 'app-records-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    PageStatusComponent,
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
    StaggerDirective,
    HasRoleDirective,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head
          title="รายการ"
          description="ตารางพร้อมตัวกรอง รายละเอียด และฟอร์มสร้าง"
          [crumbs]="[{ label: 'พื้นที่ทำงาน', route: '/home' }, { label: 'รายการ' }]"
        >
          <ng-container *appHasRole="editorRoles">
            <app-sf-button content="สร้างรายการ" variant="success" [stateMotion]="true" (clicked)="openCreate()" />
          </ng-container>
        </app-page-head>
      </div>
      <div tabs>
        <app-filter-chips [options]="chips()" [value]="store.query().status ?? 'ทั้งหมด'" (valueChange)="store.setStatus($event)" />
      </div>
      <div main>
        <app-page-status
          [loading]="store.loading()"
          [error]="store.error()"
          [empty]="store.loaded() && store.total() === 0"
          emptyTitle="ไม่พบรายการ"
          emptyDescription="ลองเปลี่ยนตัวกรอง หรือสร้างรายการใหม่"
          [emptyAction]="canEdit() ? 'สร้างรายการ' : ''"
          skeleton="table"
          [skeletonCount]="6"
          (retry)="store.load()"
          (emptyActionClick)="openCreate()"
        >
          @if (viewport.isMobile()) {
            <div class="record-cards" appStagger>
              @for (row of store.filtered(); track row.id) {
                <button type="button" class="record-card" (click)="openRecord(row)">
                  <span class="record-card__code">{{ row.code }}</span>
                  <strong>{{ row.title }}</strong>
                  <span class="fine">{{ row.owner }}</span>
                  <app-status-badge [label]="row.status" [value]="row.status" [toneMap]="toneMap" />
                </button>
              }
            </div>
            <div class="record-pager">
              <app-sf-button content="ก่อนหน้า" variant="outline" [disabled]="(store.query().page ?? 1) <= 1" (clicked)="store.setPage((store.query().page ?? 1) - 1)" />
              <span class="fine">หน้า {{ store.query().page ?? 1 }} จาก {{ store.pageCount() }}</span>
              <app-sf-button content="ถัดไป" variant="outline" [disabled]="(store.query().page ?? 1) >= store.pageCount()" (clicked)="store.setPage((store.query().page ?? 1) + 1)" />
            </div>
          } @else {
            <app-sf-grid
              [data]="store.filtered()"
              [columns]="columns"
              [options]="gridOptions"
              [totalCount]="store.total()"
              [page]="store.query().page ?? 1"
              (rowSelected)="openRow($event)"
              (stateChange)="store.applyGridState($event)"
              (csvExport)="exportFilteredCsv()"
            />
          }
        </app-page-status>
      </div>
    </app-page-workspace>

    <app-detail-drawer
      [open]="drawerOpen()"
      [title]="selected()?.title || 'รายละเอียด'"
      [subtitle]="drawerSubtitle()"
      [width]="viewport.isMobile() ? '100%' : '560px'"
      (closed)="drawerOpen.set(false)"
    >
      @if (selected(); as row) {
        <p class="fine">อัปเดต {{ row.updatedOn | dateThai:true }}</p>
        <app-status-badge [label]="row.status" [value]="row.status" [toneMap]="toneMap" />
        <p>{{ row.description }}</p>
        <dl class="detail-grid">
          <div><dt>ผู้รับผิดชอบ</dt><dd>{{ row.owner }}</dd></div>
          <div><dt>ความคืบหน้า</dt><dd>{{ row.progress }}%</dd></div>
          <div><dt>การใช้งาน</dt><dd>{{ row.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}</dd></div>
          <div>
            <dt>เอกสาร</dt>
            <dd>
              @if (row.docUrl) {
                <a [href]="row.docUrl" target="_blank" rel="noopener noreferrer">เปิดเอกสาร</a>
              } @else {
                —
              }
            </dd>
          </div>
        </dl>
        <h3>ประวัติ</h3>
        <ul class="history">
          @for (item of row.history; track item.at + item.text) {
            <li>
              <span class="fine">{{ item.at | dateThai:true }}</span>
              <span>{{ item.text }}</span>
            </li>
          }
        </ul>
      }
      <div footer>
        <ng-container *appHasRole="editorRoles">
          <app-sf-button content="ลบรายการ" variant="danger" cssClass="e-outline" [stateMotion]="true" (clicked)="confirmOpen.set(true)" />
        </ng-container>
      </div>
    </app-detail-drawer>

    <app-sf-dialog header="สร้างรายการ" width="520px" [visible]="createOpen()" (closed)="createOpen.set(false)">
      <app-form-field label="ชื่อรายการ" hint="อย่างน้อย 2 ตัวอักษร" [required]="true" [error]="titleError()" controlId="record-title">
        <app-sf-textbox
          [value]="draftTitle()"
          placeholder="ชื่อรายการ"
          (valueChange)="onTitleInput($event)"
          (blur)="titleTouched.set(true)"
        />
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
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 8px 0 0; }
    .detail-grid dt { font-size: 12px; color: var(--muted); }
    .detail-grid dd { margin: 2px 0 0; }
    h3 { margin: 8px 0 0; font-size: 14px; }
    .history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .history li { display: flex; flex-direction: column; gap: 2px; }
    .record-cards { display: flex; flex-direction: column; gap: 10px; }
    .record-card {
      display: grid;
      gap: 4px;
      width: 100%;
      padding: 14px;
      border: 1px solid var(--line);
      border-radius: var(--radius-card, 18px);
      background: var(--surface);
      color: inherit;
      text-align: left;
      font: inherit;
      cursor: pointer;
      transition: border-color 180ms var(--ease-nordic, ease), box-shadow 180ms var(--ease-nordic, ease), transform 180ms var(--ease-nordic, ease);
    }
    .record-card:hover,
    .record-card:focus-visible {
      border-color: color-mix(in srgb, var(--primary) 45%, var(--line));
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent);
    }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .record-card:hover { transform: translateY(-1px); }
    }
    :host-context(html[data-motion='full']) .record-card:hover { transform: translateY(-1px); }
    .record-card__code { font-size: 12px; color: var(--muted); }
    .record-pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }
  `,
})
export class RecordsPage implements OnInit {
  protected readonly store = inject(RecordsStore);
  protected readonly viewport = inject(ViewportService);
  private readonly notice = inject(ShellNotice);
  private readonly session = inject(SessionService);
  protected readonly toneMap = statusToneMap;
  protected readonly editorRoles = ['admin', 'lead'] as const;
  protected readonly drawerOpen = signal(false);
  protected readonly createOpen = signal(false);
  protected readonly confirmOpen = signal(false);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly draftTitle = signal('');
  protected readonly titleTouched = signal(false);
  protected readonly submitted = signal(false);
  protected readonly canEdit = computed(() => this.session.hasRole(this.editorRoles));

  protected readonly titleError = computed(() => {
    if (!this.titleTouched() && !this.submitted()) return '';
    const title = this.draftTitle().trim();
    if (!title) return 'กรอกชื่อรายการ';
    if (title.length < 2) return 'ชื่อรายการอย่างน้อย 2 ตัวอักษร';
    return '';
  });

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
    csvExportExternal: true,
    columnChooser: true,
    exportFileName: 'records',
    serverPaging: true,
    persistKey: 'records',
  });

  protected readonly chips = computed<FilterChipOption[]>(() => {
    const counts = this.store.statusCounts();
    return [
      { id: 'ทั้งหมด', label: 'ทั้งหมด', count: counts['ทั้งหมด'] ?? this.store.total() },
      { id: 'ร่าง', label: 'ร่าง', count: counts['ร่าง'] ?? 0 },
      { id: 'กำลังทำ', label: 'กำลังทำ', count: counts['กำลังทำ'] ?? 0 },
      { id: 'รอตรวจ', label: 'รอตรวจ', count: counts['รอตรวจ'] ?? 0 },
      { id: 'เสร็จ', label: 'เสร็จ', count: counts['เสร็จ'] ?? 0 },
      { id: 'ระงับ', label: 'ระงับ', count: counts['ระงับ'] ?? 0 },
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

  ngOnInit(): void {
    this.store.load();
  }

  protected openCreate(): void {
    if (!this.canEdit()) return;
    this.draftTitle.set('');
    this.titleTouched.set(false);
    this.submitted.set(false);
    this.createOpen.set(true);
  }

  protected onTitleInput(value: string): void {
    this.draftTitle.set(value);
  }

  protected openRow(event: { data?: object }): void {
    const row = event.data as RecordRow | undefined;
    if (!row?.id) return;
    this.openRecord(row);
  }

  protected openRecord(row: RecordRow): void {
    this.selectedId.set(row.id);
    this.drawerOpen.set(true);
  }

  protected saveDraft(): void {
    this.submitted.set(true);
    if (this.titleError()) {
      return;
    }
    const title = this.draftTitle().trim();
    this.store.add({
      code: `ES-${1100 + (this.store.statusCounts()['ทั้งหมด'] ?? this.store.total())}`,
      title,
      owner: this.session.user()?.name ?? 'ผู้ใช้เดโม',
      status: 'ร่าง',
      progress: 0,
      active: true,
      updatedOn: new Date().toISOString(),
      description: 'รายการใหม่ที่สร้างจากเทมเพลต',
      history: [{ at: new Date().toISOString(), text: 'สร้างรายการ' }],
    });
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

  protected exportFilteredCsv(): void {
    this.store.matching().subscribe({
      next: (rows) => {
        exportCsv(
          rows,
          [
            { field: 'code', headerText: 'รหัส' },
            { field: 'title', headerText: 'ชื่อรายการ' },
            { field: 'owner', headerText: 'ผู้รับผิดชอบ' },
            { field: 'status', headerText: 'สถานะ' },
            { field: 'progress', headerText: 'ความคืบหน้า' },
            { field: 'updatedOn', headerText: 'อัปเดต' },
          ],
          'records',
        );
        this.notice.success('ส่งออก CSV แล้ว');
      },
      error: () => this.notice.error('ส่งออก CSV ไม่สำเร็จ'),
    });
  }
}
