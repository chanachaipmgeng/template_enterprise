import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { ConfirmService } from '../../core/confirm.service';
import { exportCsv } from '../../core/file-download';
import { HasRoleDirective } from '../../core/has-role.directive';
import { t } from '../../core/i18n';
import { SessionService } from '../../core/session';
import { ShellNotice } from '../../core/shell-notice';
import { ViewportService } from '../../core/viewport.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../shared/sf/sf-grid/sf-grid';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { statusToneMap } from '../../shared/ui/badge';
import { DateThaiPipe } from '../../shared/ui/date-format';
import { RelativeTimePipe } from '../../shared/ui/relative-time';
import { DetailDrawerComponent } from '../../shared/ui/detail-drawer/detail-drawer';
import { FilterFieldsComponent, type FilterFieldChange } from '../../shared/ui/filter/filter-fields';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { HeaderCrumbActionsComponent } from '../../shared/ui/page-header/variants/header-crumb-actions';
import type { HeaderAction, HeaderActionEvent } from '../../shared/ui/page-header/header-model';
import { ModalActionsComponent } from '../../shared/ui/modal/modal-actions';
import { ModalFormComponent } from '../../shared/ui/modal/modal-form';
import { ModalComponent } from '../../shared/ui/modal/modal';
import { PageStatusComponent } from '../../shared/ui/page-status/page-status';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { RecordRow, RecordsStore } from './data';
import {
  RECORD_FILTER_IDS,
  recordsFilterFields,
  recordsFilterValues,
  recordsSearchOf,
  recordsStatusOf,
  recordsStatusOptions,
} from './records-model';

@Component({
  selector: 'app-records-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    HeaderCrumbActionsComponent,
    PageStatusComponent,
    FilterFieldsComponent,
    SfGridComponent,
    ModalComponent,
    ModalActionsComponent,
    ModalFormComponent,
    SfTextboxComponent,
    SfButtonComponent,
    FormFieldComponent,
    StatusBadgeComponent,
    DetailDrawerComponent,
    DateThaiPipe,
    RelativeTimePipe,
    HasRoleDirective,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-header-crumb-actions
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().recordsTitle }]"
          [title]="copy().recordsTitle"
          [titleActions]="headerActions()"
          (action)="onHeader($event)"
        />
        <p class="ui-lead records-lead">{{ copy().recordsLead }}</p>
      </div>
      <div tabs>
        <div class="records-filters ui-panel">
          <app-filter-fields [fields]="filterFields()" [values]="filterValues()" (fieldChange)="onFilter($event)" />
        </div>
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
            <div class="record-cards">
              @for (row of store.filtered(); track row.id; let i = $index) {
                <button type="button" class="ui-focus record-card ui-panel ui-motion ui-lift ui-press ui-rise" [style.--i]="i" (click)="openRecord(row)">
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
      width="560px"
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

    <app-modal #createModal [(open)]="createOpen" [title]="copy().recordsCreate" size="sm">
      @if (createModal.mounted()) {
        <app-modal-form>
          <app-form-field [label]="copy().recordsTitleLabel" [hint]="copy().recordsTitleHint" [required]="true" [error]="titleError()" controlId="record-title">
            <app-sf-textbox
              [value]="draftTitle()"
              [placeholder]="copy().recordsTitleLabel"
              (valueChange)="onTitleInput($event)"
              (blur)="titleTouched.set(true)"
            />
          </app-form-field>
        </app-modal-form>
      }
      @if (createModal.mounted()) {
        <app-modal-actions footer [cancelLabel]="copy().recordsCancel" [submitLabel]="copy().recordsSave" (cancelled)="createOpen.set(false)" (submitted)="saveDraft()" />
      }
    </app-modal>
  `,
  styles: `
    .records-lead { margin: var(--space-2) 0 0; }
    .records-filters { --panel-pad: var(--space-4); min-width: 0; }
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
      text-align: start;
      font: inherit;
      cursor: pointer;
    }
    .record-card:hover,
    .record-card:focus-visible { border-color: color-mix(in srgb, var(--primary) 45%, var(--border-glass)); }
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
  private readonly createModal = viewChild(ModalComponent);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly copy = computed(() => {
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
      recordsSearch: t('recordsSearch'),
    };
  });
  protected readonly draftTitle = signal('');
  protected readonly titleTouched = signal(false);
  protected readonly submitted = signal(false);
  protected readonly canEdit = computed(() => this.session.hasRole(this.editorRoles));

  protected readonly titleError = computed(() => {
    if (!this.titleTouched() && !this.submitted()) return '';
    const title = this.draftTitle().trim();
    if (!title) return t('recordsTitleRequired');
    if (title.length < 2) return t('recordsTitleMin');
    return '';
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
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
    search: false,
    autoFreezeDesktop: 1,
    excelExport: true,
    csvExport: true,
    csvExportExternal: true,
    columnChooser: true,
    exportFileName: 'records',
    serverPaging: true,
    persistKey: 'records',
  });

  protected readonly headerActions = computed<HeaderAction[]>(() => {
    if (!this.canEdit()) return [];
    return [{ id: 'create', label: t('recordsCreate'), variant: 'success' }];
  });

  protected readonly statusRows = computed(() => {
    const counts = this.store.statusCounts();
    return [
      { id: 'ทั้งหมด', label: t('recordsStatusAll'), count: counts['ทั้งหมด'] ?? this.store.total() },
      { id: 'ร่าง', label: t('recordsStatusDraft'), count: counts['ร่าง'] ?? 0 },
      { id: 'กำลังทำ', label: t('recordsStatusDoing'), count: counts['กำลังทำ'] ?? 0 },
      { id: 'รอตรวจ', label: t('recordsStatusReview'), count: counts['รอตรวจ'] ?? 0 },
      { id: 'เสร็จ', label: t('recordsStatusDone'), count: counts['เสร็จ'] ?? 0 },
      { id: 'ระงับ', label: t('recordsStatusHold'), count: counts['ระงับ'] ?? 0 },
    ];
  });

  protected readonly filterFields = computed(() =>
    recordsFilterFields(t('recordsSearch'), t('recordsColStatus'), recordsStatusOptions(this.statusRows())),
  );

  protected readonly filterValues = computed(() => recordsFilterValues(this.store.query().search, this.store.query().status));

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

  protected onHeader(event: HeaderActionEvent): void {
    if (event.id === 'create') this.openCreate();
  }

  protected onFilter(change: FilterFieldChange): void {
    if (change.id === RECORD_FILTER_IDS.search) {
      const search = recordsSearchOf(change.value);
      if ((this.store.query().search ?? '') === search) return;
      this.store.setSearch(search);
      return;
    }
    if (change.id === RECORD_FILTER_IDS.status) {
      const status = recordsStatusOf(change.value);
      if ((this.store.query().status ?? 'ทั้งหมด') === status) return;
      this.store.setStatus(status);
    }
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
      this.createModal()?.reject();
      return;
    }
    const title = this.draftTitle().trim();
    this.store.add({
      code: `ES-${1100 + (this.store.statusCounts()['ทั้งหมด'] ?? this.store.total())}`,
      title,
      owner: this.session.user()?.name ?? t('recordsNewOwner'),
      status: 'ร่าง',
      progress: 0,
      active: true,
      updatedOn: new Date().toISOString(),
      description: t('recordsNewDescription'),
      history: [{ at: new Date().toISOString(), text: t('recordsNewHistory') }],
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
            { field: 'code', headerText: t('recordsColCode') },
            { field: 'title', headerText: t('recordsColTitle') },
            { field: 'owner', headerText: t('recordsOwner') },
            { field: 'status', headerText: t('recordsColStatus') },
            { field: 'progress', headerText: t('recordsColProgress') },
            { field: 'updatedOn', headerText: t('recordsColUpdated') },
          ],
          'records',
        );
        this.notice.success(t('recordsExportOk'));
      },
      error: () => this.notice.error(t('recordsExportFail')),
    });
  }
}
