import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { ConfirmService } from '../../core/confirm.service';
import { exportCsv } from '../../core/file-download';
import { HasRoleDirective } from '../../core/has-role.directive';
import { localeSignal, t } from '../../core/i18n';
import { SessionService } from '../../core/session';
import { ShellNotice } from '../../core/shell-notice';
import { ViewportService } from '../../core/viewport.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfDialogComponent } from '../../shared/sf/sf-dialog/sf-dialog';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../shared/sf/sf-grid/sf-grid';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { statusToneMap } from '../../shared/ui/badge';
import { DateThaiPipe } from '../../shared/ui/date-format';
import { RelativeTimePipe } from '../../shared/ui/relative-time';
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
    StatusBadgeComponent,
    DetailDrawerComponent,
    DateThaiPipe,
    RelativeTimePipe,
    StaggerDirective,
    HasRoleDirective,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head
          [title]="copy().recordsTitle"
          [description]="copy().recordsLead"
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().recordsTitle }]"
        >
          <ng-container *appHasRole="editorRoles">
            <app-sf-button [content]="copy().recordsCreate" variant="success" [stateMotion]="true" (clicked)="openCreate()" />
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
          [emptyTitle]="copy().recordsEmptyTitle"
          [emptyDescription]="copy().recordsEmptyLead"
          [emptyAction]="canEdit() ? copy().recordsCreate : ''"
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
              <app-sf-button [content]="copy().recordsPrev" variant="outline" [disabled]="(store.query().page ?? 1) <= 1" (clicked)="store.setPage((store.query().page ?? 1) - 1)" />
              <span class="fine">{{ copy().recordsPageOf }} {{ store.query().page ?? 1 }} / {{ store.pageCount() }}</span>
              <app-sf-button [content]="copy().recordsNext" variant="outline" [disabled]="(store.query().page ?? 1) >= store.pageCount()" (clicked)="store.setPage((store.query().page ?? 1) + 1)" />
            </div>
          } @else {
            <app-sf-grid
              [data]="store.filtered()"
              [columns]="columns()"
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
      [title]="selected()?.title || copy().recordsDetailFallback"
      [subtitle]="drawerSubtitle()"
      [width]="viewport.isMobile() ? '100%' : '560px'"
      (closed)="drawerOpen.set(false)"
    >
      @if (selected(); as row) {
        <p class="fine">{{ copy().recordsUpdated }} {{ row.updatedOn | dateThai:true }} · {{ row.updatedOn | relativeTime }}</p>
        <app-status-badge [label]="row.status" [value]="row.status" [toneMap]="toneMap" />
        <p>{{ row.description }}</p>
        <dl class="ui-grid-2 detail-grid">
          <div><dt>{{ copy().recordsOwner }}</dt><dd>{{ row.owner }}</dd></div>
          <div><dt>{{ copy().recordsProgress }}</dt><dd>{{ row.progress }}%</dd></div>
          <div><dt>{{ copy().recordsUsage }}</dt><dd>{{ row.active ? copy().recordsActiveOn : copy().recordsActiveOff }}</dd></div>
          <div>
            <dt>{{ copy().recordsDoc }}</dt>
            <dd>
              @if (row.docUrl) {
                <a [href]="row.docUrl" target="_blank" rel="noopener noreferrer">{{ copy().recordsDocOpen }}</a>
              } @else {
                —
              }
            </dd>
          </div>
        </dl>
        <h3>{{ copy().recordsHistory }}</h3>
        <ul class="history">
          @for (item of row.history; track item.at + item.text) {
            <li>
              <span class="fine">{{ item.at | dateThai:true }} · {{ item.at | relativeTime }}</span>
              <span>{{ item.text }}</span>
            </li>
          }
        </ul>
      }
      <div footer>
        <ng-container *appHasRole="editorRoles">
          <app-sf-button [content]="copy().recordsDelete" variant="danger" cssClass="e-outline" [stateMotion]="true" (clicked)="askRemove()" />
        </ng-container>
      </div>
    </app-detail-drawer>

    <app-sf-dialog [header]="copy().recordsCreate" width="520px" [visible]="createOpen()" (closed)="createOpen.set(false)">
      <app-form-field [label]="copy().recordsTitleLabel" [hint]="copy().recordsTitleHint" [required]="true" [error]="titleError()" controlId="record-title">
        <app-sf-textbox
          [value]="draftTitle()"
          [placeholder]="copy().recordsTitleLabel"
          (valueChange)="onTitleInput($event)"
          (blur)="titleTouched.set(true)"
        />
      </app-form-field>
      <div class="dialog-actions">
        <app-sf-button [content]="copy().recordsCancel" [stateMotion]="true" (clicked)="createOpen.set(false)" />
        <app-sf-button [content]="copy().recordsSave" variant="primary" [stateMotion]="true" (clicked)="saveDraft()" />
      </div>
    </app-sf-dialog>
  `,
  styles: `
    .dialog-actions { display: flex; justify-content: flex-end; gap: var(--space-2); margin-top: var(--space-4); }
    .detail-grid { margin: var(--space-2) 0 0; }
    .detail-grid dt { font-size: var(--text-sm); color: var(--muted); }
    .detail-grid dd { margin: var(--space-0-5) 0 0; }
    h3 { margin: var(--space-2) 0 0; font-size: var(--text-md); }
    .history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-2); }
    .history li { display: flex; flex-direction: column; gap: var(--space-0-5); }
    .record-cards { display: flex; flex-direction: column; gap: var(--space-2-5); }
    .record-card {
      display: grid;
      gap: var(--space-1);
      width: 100%;
      padding: var(--space-3-5);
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
    .record-card__code { font-size: var(--text-sm); color: var(--muted); }
    .record-pager { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); margin-top: var(--space-3); }
  `,
})
export class RecordsPage implements OnInit {
  protected readonly store = inject(RecordsStore);
  protected readonly viewport = inject(ViewportService);
  private readonly notice = inject(ShellNotice);
  private readonly session = inject(SessionService);
  private readonly confirm = inject(ConfirmService);
  protected readonly toneMap = statusToneMap;
  protected readonly editorRoles = ['admin', 'lead'] as const;
  protected readonly drawerOpen = signal(false);
  protected readonly createOpen = signal(false);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      workspace: t('workspace'),
      recordsTitle: t('recordsTitle'),
      recordsLead: t('recordsLead'),
      recordsCreate: t('recordsCreate'),
      recordsEmptyTitle: t('recordsEmptyTitle'),
      recordsEmptyLead: t('recordsEmptyLead'),
      recordsDelete: t('recordsDelete'),
      recordsDetailFallback: t('recordsDetailFallback'),
      recordsUpdated: t('recordsUpdated'),
      recordsOwner: t('recordsOwner'),
      recordsProgress: t('recordsProgress'),
      recordsUsage: t('recordsUsage'),
      recordsActiveOn: t('recordsActiveOn'),
      recordsActiveOff: t('recordsActiveOff'),
      recordsDoc: t('recordsDoc'),
      recordsDocOpen: t('recordsDocOpen'),
      recordsHistory: t('recordsHistory'),
      recordsPrev: t('recordsPrev'),
      recordsNext: t('recordsNext'),
      recordsPageOf: t('recordsPageOf'),
      recordsSave: t('recordsSave'),
      recordsCancel: t('recordsCancel'),
      recordsTitleLabel: t('recordsTitleLabel'),
      recordsTitleHint: t('recordsTitleHint'),
    };
  });
  protected readonly draftTitle = signal('');
  protected readonly titleTouched = signal(false);
  protected readonly submitted = signal(false);
  protected readonly canEdit = computed(() => this.session.hasRole(this.editorRoles));

  protected readonly titleError = computed(() => {
    localeSignal();
    if (!this.titleTouched() && !this.submitted()) return '';
    const title = this.draftTitle().trim();
    if (!title) return t('recordsTitleRequired');
    if (title.length < 2) return t('recordsTitleMin');
    return '';
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'code', headerText: t('recordsColCode'), width: 120, isPrimaryKey: true, cellType: 'code' },
      { field: 'title', headerText: t('recordsColTitle'), width: 260, cellType: 'title-sub', subtitleField: 'owner' },
      { field: 'status', headerText: t('recordsColStatus'), width: 120, cellType: 'badge', toneMap: statusToneMap },
      { field: 'progress', headerText: t('recordsColProgress'), width: 150, cellType: 'progress', suffix: '%' },
      { field: 'updatedOn', headerText: t('recordsColUpdated'), width: 140, cellType: 'datetime' },
      { field: 'active', headerText: t('recordsColActive'), width: 110, cellType: 'boolean', trueLabel: t('recordsOn'), falseLabel: t('recordsOff') },
      { field: 'docUrl', headerText: t('recordsColDoc'), width: 120, cellType: 'link', linkLabel: t('recordsDocOpen') },
    ];
  });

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
    localeSignal();
    return [
      { id: 'ทั้งหมด', label: t('recordsStatusAll'), count: counts['ทั้งหมด'] ?? this.store.total() },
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
    this.notice.success(t('recordsSaved'));
  }

  protected async askRemove(): Promise<void> {
    const ok = await this.confirm.ask({
      title: t('recordsDelete'),
      message: t('recordsDeleteAsk'),
      confirmLabel: t('recordsDelete'),
      cancelLabel: t('confirmCancel'),
    });
    if (ok) this.removeSelected();
  }

  protected removeSelected(): void {
    const id = this.selectedId();
    if (id) this.store.remove(id);
    this.drawerOpen.set(false);
    this.notice.success(t('recordsDeleted'));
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
        this.notice.success(t('recordsExportOk'));
      },
      error: () => this.notice.error(t('recordsExportFail')),
    });
  }
}
