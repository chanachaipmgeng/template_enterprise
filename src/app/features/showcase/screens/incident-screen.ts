import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { type DragEventArgs } from '@syncfusion/ej2-angular-kanban';
import { localeSignal, t, type MessageKey } from '../../../core/i18n';
import { SessionService } from '../../../core/session';
import { ShellNotice } from '../../../core/shell-notice';
import { SfKanbanComponent, type SfKanbanCard, type SfKanbanColumn } from '../../../shared/sf/sf-kanban/sf-kanban';
import {
  DetailDrawerComponent,
  FilterChipsComponent,
  FormFieldComponent,
  HeaderTabsNavComponent,
  ModalActionsComponent,
  ModalComponent,
  ModalFormComponent,
  PersonAvatarComponent,
  StatusBadgeComponent,
  formatRelativeTime,
  sameDay,
  type FilterChipOption,
  type HeaderAction,
  type HeaderActionEvent,
  type HeaderTab,
} from '../../../shared/ui';
import type { BadgeTone } from '../../../shared/ui/badge';
import { INCIDENT_OWNERS, sampleIncidents } from './incident-data';
import {
  INCIDENT_FILTERS,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  addIncidentNote,
  barSpan,
  createIncident,
  filterIncidents,
  incidentById,
  incidentNameIssue,
  incidentSummary,
  isIncidentSeverity,
  isIncidentStatus,
  moveIncident,
  nextIncidentStatus,
  nowPercent,
  ownerById,
  reopenIncident,
  timelineRows,
  timelineWindow,
  type Incident,
  type IncidentAlertStatus,
  type IncidentFilter,
  type IncidentSeverity,
  type IncidentStatus,
  type IncidentView,
} from './incident-model';

const SEVERITY_KEY: Record<IncidentSeverity, MessageKey> = {
  critical: 'incidentSevCritical',
  high: 'incidentSevHigh',
  medium: 'incidentSevMedium',
  low: 'incidentSevLow',
  info: 'incidentSevInfo',
};

const STATUS_KEY: Record<IncidentStatus, MessageKey> = {
  new: 'incidentStatusNew',
  triage: 'incidentStatusTriage',
  containing: 'incidentStatusContaining',
  resolved: 'incidentStatusResolved',
};

const ALERT_KEY: Record<IncidentAlertStatus, MessageKey> = {
  new: 'incidentAlertNew',
  assigned: 'incidentAlertAssigned',
  suppressed: 'incidentAlertSuppressed',
  resolved: 'incidentAlertResolved',
};

const SEVERITY_BADGE: Record<IncidentSeverity, BadgeTone> = {
  critical: 'danger',
  high: 'coral',
  medium: 'warning',
  low: 'info',
  info: 'primary',
};

const STATUS_BADGE: Record<IncidentStatus, BadgeTone> = {
  new: 'info',
  triage: 'warning',
  containing: 'coral',
  resolved: 'success',
};

const ADVANCE_KEY: Record<Exclude<IncidentStatus, 'resolved'>, MessageKey> = {
  new: 'incidentAdvanceTriage',
  triage: 'incidentAdvanceContain',
  containing: 'incidentAdvanceResolve',
};

let nextCode = 560;

@Component({
  selector: 'app-showcase-incident-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    DetailDrawerComponent,
    FilterChipsComponent,
    FormFieldComponent,
    HeaderTabsNavComponent,
    ModalActionsComponent,
    ModalComponent,
    ModalFormComponent,
    PersonAvatarComponent,
    SfKanbanComponent,
    StatusBadgeComponent,
  ],
  template: `
    <section class="inc">
      <app-header-tabs-nav
        [title]="copy().title"
        [tabs]="tabs()"
        [(tab)]="tab"
        [actions]="actions()"
        (action)="onHeader($event)"
      />
      <p class="inc-lead">{{ summaryText() }}</p>

      @if (view() === 'board') {
        <div class="inc-board">
          <app-filter-chips [options]="severityChips()" [value]="filter()" (valueChange)="setFilter($event)" />
          <div class="inc-kanban ui-panel">
            <app-sf-kanban
              [columns]="columns()"
              [cards]="cards()"
              [cardTemplate]="cardTemplateRef() ?? null"
              [columnTemplate]="columnTemplateRef() ?? null"
              [options]="kanbanOptions"
              height="100%"
              (dragStop)="onDrag($event)"
            />
          </div>
        </div>
      } @else {
        <article class="inc-timeline ui-panel">
          <header class="inc-tl-head">
            <div>
              <h3>{{ copy().timelineTitle }}</h3>
              <p class="ui-note">{{ copy().timelineLead }}</p>
            </div>
            <ul class="inc-legend">
              @for (severity of legend; track severity) {
                <li>
                  <span class="inc-swatch" [attr.data-sev]="severity" aria-hidden="true"></span>
                  {{ severityLabel(severity) }}
                </li>
              }
            </ul>
          </header>
          <div class="inc-tl-scroll">
            <div class="inc-tl-grid">
              <div class="inc-tl-days" aria-hidden="true">
                <span class="inc-tl-gutter"></span>
                @for (day of window().days; track day.getTime()) {
                  <span class="inc-tl-day" [class.is-today]="isToday(day)">{{ dayLabel(day) }}</span>
                }
              </div>
              <div class="inc-tl-plot" aria-hidden="true">
                <div class="inc-now" [style.left.%]="nowAt()">
                  <span class="tabular-nums">{{ clock() | date: 'HH:mm' }}</span>
                </div>
              </div>
              @for (item of timeline(); track item.id) {
                <button
                  type="button"
                  class="inc-tl-row ui-focus ui-motion"
                  [attr.aria-label]="rowLabel(item)"
                  (click)="openIncident(item.id)"
                >
                  <span class="inc-tl-name">
                    <span class="inc-code tabular-nums">{{ item.code }}</span>
                    <span class="truncate">{{ item.title }}</span>
                  </span>
                  <span class="inc-tl-track">
                    <span
                      class="inc-bar"
                      [class.is-closed]="item.status === 'resolved'"
                      [attr.data-sev]="item.severity"
                      [style.left.%]="bar(item).left"
                      [style.width.%]="bar(item).width"
                      [title]="item.code + ' · ' + statusLabel(item.status)"
                    >
                      @if (bar(item).width >= 14 && item.status !== 'resolved') {
                        <span class="inc-bar-status">{{ statusLabel(item.status) }}</span>
                      }
                    </span>
                  </span>
                </button>
              }
            </div>
          </div>
        </article>
      }
    </section>

    <ng-template #cardTpl let-row>
      @if (incidentOf(row.Id); as item) {
        <article class="inc-card" [attr.data-sev]="item.severity">
          <header class="inc-card-top">
            <app-status-badge [label]="severityLabel(item.severity)" [tone]="severityTone(item.severity)" />
            <span class="inc-code tabular-nums">{{ item.code }}</span>
          </header>
          <button type="button" class="inc-card-title ui-btn-reset ui-focus" (click)="openIncident(item.id)">
            {{ item.title }}
          </button>
          <p class="inc-card-meta">{{ alertCount(item) }}</p>
          <footer class="inc-card-foot">
            @if (ownerOf(item); as owner) {
              <app-person-avatar [personId]="owner.id" [name]="owner.name" size="xs" />
            } @else {
              <span class="inc-unowned">{{ copy().noOwner }}</span>
            }
            <span class="inc-when">{{ when(item.updatedAt) }}</span>
            @if (advanceLabel(item); as label) {
              <button type="button" class="e-btn e-small ui-press" (click)="advance($event, item)">{{ label }}</button>
            }
          </footer>
        </article>
      }
    </ng-template>

    <ng-template #columnTpl let-column>
      <span>{{ column.headerText }}</span>
      <span class="tabular-nums">{{ column.count }}</span>
      @if (!column.count) {
        <span class="inc-col-empty">{{ copy().emptyColumn }}</span>
      }
    </ng-template>

    <app-detail-drawer
      [open]="drawerOpen()"
      [title]="drawerTitle()"
      [subtitle]="drawerSubtitle()"
      width="560px"
      (closed)="drawerOpen.set(false)"
    >
      @if (selected(); as item) {
        <div class="inc-drawer-badges">
          <app-status-badge [label]="severityLabel(item.severity)" [tone]="severityTone(item.severity)" />
          <app-status-badge [label]="statusLabel(item.status)" [tone]="statusTone(item.status)" />
        </div>
        <ol class="inc-steps">
          @for (status of statuses; track status) {
            <li [class.is-done]="stepDone(item, status)" [class.is-current]="item.status === status">
              {{ statusLabel(status) }}
            </li>
          }
        </ol>
        <h3>{{ linkedLabel(item) }}</h3>
        @if (item.alerts.length) {
          <ul class="inc-alerts">
            @for (alert of item.alerts; track alert.id) {
              <li>
                <strong>{{ alert.title }}</strong>
                <span class="fine">{{ alert.id }} · {{ alert.source }} · {{ when(alert.at) }}</span>
                <app-status-badge [label]="alertLabel(alert.status)" tone="secondary" />
              </li>
            }
          </ul>
        } @else {
          <p class="ui-note">{{ copy().linkedNone }}</p>
        }
        <h3>{{ copy().owner }}</h3>
        @if (ownerOf(item); as owner) {
          <div class="inc-owner">
            <app-person-avatar [personId]="owner.id" [name]="owner.name" size="sm" [showName]="true" [subtitle]="owner.title" />
          </div>
        } @else {
          <p>{{ copy().noOwner }}</p>
        }
        <h3>{{ copy().notes }}</h3>
        @if (item.notes.length) {
          <ul class="inc-notes">
            @for (note of item.notes; track note.at.getTime() + note.text) {
              <li>
                <p>{{ note.text }}</p>
                <span class="fine">{{ note.author }} · {{ when(note.at) }}</span>
              </li>
            }
          </ul>
        }
        <label class="inc-note-box">
          <span class="ui-visually-hidden">{{ copy().notePlaceholder }}</span>
          <input
            class="e-input"
            [value]="noteDraft()"
            [placeholder]="copy().notePlaceholder"
            (input)="noteDraft.set(read($event))"
          />
          <button type="button" class="e-btn ui-press" [disabled]="!noteDraft().trim()" (click)="addNote()">
            {{ copy().noteAdd }}
          </button>
        </label>
      }
      <div footer>
        @if (selected(); as item) {
          @if (item.status === 'resolved') {
            <button type="button" class="e-btn e-outline ui-press" (click)="reopen()">{{ copy().reopen }}</button>
          } @else {
            <button type="button" class="e-btn e-primary ui-press" (click)="resolveSelected()">{{ copy().resolve }}</button>
          }
        }
      </div>
    </app-detail-drawer>

    <app-modal #createModal [title]="copy().createTitle" [(open)]="createOpen" size="md">
      @if (createModal.mounted()) {
        <p class="ui-note">{{ copy().createLead }}</p>
        <app-modal-form>
          <app-form-field controlId="inc-name" [label]="copy().fieldName" [required]="true" [error]="nameError()">
            <input id="inc-name" class="e-input" [value]="draftTitle()" (input)="draftTitle.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="inc-severity" [label]="copy().fieldSeverity">
            <select id="inc-severity" class="e-input" [value]="draftSeverity()" (change)="draftSeverity.set(readSeverity($event))">
              @for (severity of severities; track severity) {
                <option [value]="severity">{{ severityLabel(severity) }}</option>
              }
            </select>
          </app-form-field>
          <app-form-field controlId="inc-owner" [label]="copy().fieldOwner">
            <select id="inc-owner" class="e-input" [value]="draftOwner()" (change)="draftOwner.set(read($event))">
              <option value="">{{ copy().noOwner }}</option>
              @for (owner of owners; track owner.id) {
                <option [value]="owner.id">{{ owner.name }} · {{ owner.title }}</option>
              }
            </select>
          </app-form-field>
          <p class="ui-note">{{ copy().linkedNone }}</p>
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().cancel"
        [submitLabel]="copy().open"
        (cancelled)="createOpen.set(false)"
        (submitted)="saveIncident()"
      />
    </app-modal>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .inc { display: grid; gap: var(--space-3); min-width: 0; }
    .inc-lead { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .inc-board { display: grid; gap: var(--space-3); min-width: 0; }
    .inc-kanban {
      min-width: 0;
      min-height: 28rem;
      height: min(36rem, calc(var(--ws-pane-h, 100dvh) - 14rem));
      overflow: auto;
      padding: var(--space-2);
    }
    .inc-kanban app-sf-kanban { display: block; height: 100%; min-width: 44rem; }
    .inc-card { display: grid; gap: var(--space-1-5); min-width: 0; }
    .inc-card-top, .inc-card-foot, .inc-drawer-badges, .inc-owner, .inc-note-box {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      min-width: 0;
    }
    .inc-card-top { justify-content: space-between; }
    .inc-card-title {
      text-align: start;
      color: var(--ink);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .inc-card-meta, .inc-when, .inc-unowned, .fine { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .inc-card-foot { flex-wrap: wrap; }
    .inc-card-foot .e-btn { margin-inline-start: auto; }
    .inc-col-empty { display: block; width: 100%; color: var(--muted); font-size: var(--text-xs); font-weight: 500; }
    .inc-timeline { display: grid; gap: var(--space-3); min-width: 0; }
    .inc-tl-head { display: flex; justify-content: space-between; gap: var(--space-3); align-items: start; }
    .inc-tl-head h3 { margin: 0; font-size: var(--text-lg); }
    .inc-legend { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; color: var(--muted); font-size: var(--text-sm); }
    .inc-legend li { display: inline-flex; align-items: center; gap: var(--space-1); }
    .inc-swatch { width: 0.55rem; height: 0.55rem; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .inc-swatch[data-sev='critical'], .inc-bar[data-sev='critical'] { background: var(--bad); }
    .inc-swatch[data-sev='high'], .inc-bar[data-sev='high'] { background: var(--coral); }
    .inc-swatch[data-sev='medium'], .inc-bar[data-sev='medium'] { background: var(--amber); }
    .inc-swatch[data-sev='low'], .inc-bar[data-sev='low'] { background: var(--cyan); }
    .inc-swatch[data-sev='info'], .inc-bar[data-sev='info'] { background: var(--primary-bright); }
    .inc-tl-scroll { overflow-x: auto; min-width: 0; }
    .inc-tl-grid { position: relative; min-width: 42rem; display: grid; }
    .inc-tl-days, .inc-tl-row {
      display: grid;
      grid-template-columns: 12rem minmax(0, 1fr);
      gap: var(--space-2);
      align-items: center;
    }
    .inc-tl-days { grid-template-columns: 12rem repeat(7, minmax(0, 1fr)); color: var(--muted); font-size: var(--text-xs); }
    .inc-tl-day { text-align: center; padding: var(--space-1) 0; }
    .inc-tl-day.is-today { color: var(--ink); font-weight: 700; background: color-mix(in srgb, var(--primary-bright) 12%, transparent); border-radius: var(--radius-sm); }
    .inc-tl-row {
      width: 100%;
      margin: 0;
      padding: var(--space-2) 0;
      border: 0;
      border-top: 1px solid var(--line);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      grid-template-columns: 12rem minmax(0, 1fr);
    }
    .inc-tl-name, .inc-tl-gutter {
      position: sticky;
      left: 0;
      z-index: var(--z-raised);
      background: var(--surface-glass);
    }
    .inc-tl-name { display: grid; min-width: 0; }
    .inc-code { color: var(--muted); font-size: var(--text-xs); }
    .inc-tl-track {
      position: relative;
      display: block;
      height: 1.6rem;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--line) 70%, transparent);
    }
    .inc-bar {
      position: absolute;
      top: 0.2rem;
      bottom: 0.2rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 0 var(--space-2);
      border-radius: var(--radius-pill);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 700;
    }
    .inc-bar.is-closed { opacity: 0.55; }
    .inc-tl-plot {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 12rem;
      pointer-events: none;
      z-index: var(--z-raised);
    }
    .inc-now {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 0;
      border-left: 1px solid var(--coral);
    }
    .inc-now span {
      position: absolute;
      top: 0;
      left: var(--space-1);
      color: var(--coral);
      font-size: var(--text-xs);
    }
    .inc-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-1); margin: 0; padding: 0; list-style: none; }
    .inc-steps li { color: var(--muted); font-size: var(--text-xs); text-align: center; }
    .inc-steps li.is-done, .inc-steps li.is-current { color: var(--ink); font-weight: 700; }
    .inc-alerts, .inc-notes { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .inc-alerts li, .inc-notes li { display: grid; gap: var(--space-0-5); }
    .inc-alerts strong, .inc-notes p { margin: 0; }
    .inc-note-box input { flex: 1; min-width: 0; }
    h3 { margin: 0; font-size: var(--text-sm); }
    @media (max-width: 640px) {
      .inc-tl-head { flex-direction: column; }
      .inc-kanban { min-height: 24rem; }
    }
  `,
})
export class ShowcaseIncidentScreen {
  private readonly session = inject(SessionService);
  private readonly notice = inject(ShellNotice);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly createModal = viewChild<ModalComponent>('createModal');
  protected readonly kanbanOptions = {
    cardSettings: { headerField: 'Id', contentField: 'Title', tagsField: 'Tags' },
  };
  protected readonly cardTemplateRef = viewChild<TemplateRef<unknown>>('cardTpl');
  protected readonly columnTemplateRef = viewChild<TemplateRef<unknown>>('columnTpl');

  protected readonly owners = INCIDENT_OWNERS;
  protected readonly statuses = INCIDENT_STATUSES;
  protected readonly severities = INCIDENT_SEVERITIES;
  protected readonly legend: readonly IncidentSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];
  protected readonly rows = signal(sampleIncidents());
  protected readonly clock = signal(new Date());
  protected readonly tab = signal('board');
  protected readonly filter = signal<IncidentFilter>('all');
  protected readonly selectedId = signal<string | null>(null);
  protected readonly drawerOpen = signal(false);
  protected readonly createOpen = signal(false);
  protected readonly draftTitle = signal('');
  protected readonly draftSeverity = signal<IncidentSeverity>('high');
  protected readonly draftOwner = signal('');
  protected readonly noteDraft = signal('');
  protected readonly tried = signal(false);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('incidentTitle'),
      timelineTitle: t('incidentTimelineTitle'),
      timelineLead: t('incidentTimelineLead'),
      noOwner: t('incidentNoOwner'),
      emptyColumn: t('incidentEmptyColumn'),
      owner: t('incidentOwner'),
      notes: t('incidentNotes'),
      notePlaceholder: t('incidentNotePlaceholder'),
      noteAdd: t('incidentNoteAdd'),
      resolve: t('incidentResolve'),
      reopen: t('incidentReopen'),
      createTitle: t('incidentCreateTitle'),
      createLead: t('incidentCreateLead'),
      fieldName: t('incidentFieldName'),
      fieldSeverity: t('incidentFieldSeverity'),
      fieldOwner: t('incidentFieldOwner'),
      linkedNone: t('incidentLinkedNone'),
      cancel: t('incidentCancel'),
      open: t('incidentOpen'),
    };
  });

  protected readonly view = computed<IncidentView>(() => (this.tab() === 'timeline' ? 'timeline' : 'board'));
  protected readonly summary = computed(() => incidentSummary(this.rows()));
  protected readonly visible = computed(() => filterIncidents(this.rows(), this.filter()));
  protected readonly timeline = computed(() => timelineRows(this.rows()));
  protected readonly window = computed(() => timelineWindow(this.clock()));
  protected readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? incidentById(this.rows(), id) : undefined;
  });

  protected readonly tabs = computed<HeaderTab[]>(() => {
    localeSignal();
    return [
      { id: 'board', label: t('incidentTabBoard'), count: this.summary().open },
      { id: 'timeline', label: t('incidentTabTimeline') },
    ];
  });

  protected readonly actions = computed<HeaderAction[]>(() => {
    localeSignal();
    return [{ id: 'create', label: t('incidentCreate'), variant: 'primary', icon: 'e-icons e-plus' }];
  });

  protected readonly columns = computed<SfKanbanColumn[]>(() => {
    localeSignal();
    return INCIDENT_STATUSES.map((status) => ({ key: status, header: t(STATUS_KEY[status]), showItemCount: true }));
  });

  protected readonly cards = computed<SfKanbanCard[]>(() =>
    this.visible().map((item) => ({ id: item.id, title: item.title, status: item.status })),
  );

  protected readonly severityChips = computed<FilterChipOption[]>(() => {
    localeSignal();
    return INCIDENT_FILTERS.map((id) => ({
      id,
      label: id === 'all' ? t('incidentSevAll') : t(SEVERITY_KEY[id]),
    }));
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    const timer = setInterval(() => this.clock.set(new Date()), 30_000);
    destroyRef.onDestroy(() => clearInterval(timer));
    afterNextRender(() => {
      const observer = new MutationObserver(() => this.labelEmptyColumns());
      observer.observe(this.host.nativeElement, { childList: true, subtree: true });
      this.labelEmptyColumns();
      destroyRef.onDestroy(() => observer.disconnect());
    });
    effect(() => {
      this.view();
      this.labelEmptyColumns();
    });
  }

  private labelEmptyColumns(): void {
    const label = this.copy().emptyColumn;
    for (const node of this.host.nativeElement.querySelectorAll('.e-empty-card')) {
      if (node.textContent !== label) node.textContent = label;
      if (node.getAttribute('aria-label') !== label) node.setAttribute('aria-label', label);
    }
  }

  protected summaryText(): string {
    localeSignal();
    const summary = this.summary();
    return t('incidentSummary')
      .replace('{open}', String(summary.open))
      .replace('{unowned}', String(summary.unowned))
      .replace('{critical}', String(summary.critical));
  }

  protected setFilter(value: string): void {
    this.filter.set(value === 'all' || isIncidentSeverity(value) ? value : 'all');
  }

  protected onHeader(event: HeaderActionEvent): void {
    if (event.id === 'create') this.openCreate();
  }

  protected incidentOf(id: string): Incident | undefined {
    return incidentById(this.rows(), id);
  }

  protected ownerOf(item: Incident) {
    return ownerById(this.owners, item.ownerId);
  }

  protected severityLabel(severity: IncidentSeverity): string {
    localeSignal();
    return t(SEVERITY_KEY[severity]);
  }

  protected statusLabel(status: IncidentStatus): string {
    localeSignal();
    return t(STATUS_KEY[status]);
  }

  protected alertLabel(status: IncidentAlertStatus): string {
    localeSignal();
    return t(ALERT_KEY[status]);
  }

  protected severityTone(severity: IncidentSeverity): BadgeTone {
    return SEVERITY_BADGE[severity];
  }

  protected statusTone(status: IncidentStatus): BadgeTone {
    return STATUS_BADGE[status];
  }

  protected alertCount(item: Incident): string {
    localeSignal();
    return t('incidentAlerts').replace('{n}', String(item.alerts.length));
  }

  protected linkedLabel(item: Incident): string {
    localeSignal();
    return t('incidentLinked').replace('{n}', String(item.alerts.length));
  }

  protected advanceLabel(item: Incident): string {
    localeSignal();
    if (item.status === 'resolved') return '';
    return t(ADVANCE_KEY[item.status]);
  }

  protected when(value: Date): string {
    localeSignal();
    return formatRelativeTime(value, localeSignal(), this.clock().getTime());
  }

  protected rowLabel(item: Incident): string {
    localeSignal();
    return t('incidentRowLabel')
      .replace('{code}', item.code)
      .replace('{title}', item.title)
      .replace('{status}', this.statusLabel(item.status));
  }

  protected isToday(day: Date): boolean {
    return sameDay(day, this.clock());
  }

  protected dayLabel(day: Date): string {
    localeSignal();
    if (this.isToday(day)) return t('incidentToday');
    return new Intl.DateTimeFormat(localeSignal() === 'en' ? 'en' : 'th', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(day);
  }

  protected bar(item: Incident) {
    return barSpan(item, this.window(), this.clock());
  }

  protected nowAt(): number {
    return nowPercent(this.window(), this.clock());
  }

  protected drawerTitle(): string {
    const item = this.selected();
    return item ? `${item.code} · ${item.title}` : '';
  }

  protected drawerSubtitle(): string {
    localeSignal();
    const item = this.selected();
    if (!item) return '';
    return t('incidentDrawerOpened')
      .replace('{severity}', this.severityLabel(item.severity))
      .replace('{when}', this.when(item.openedAt));
  }

  protected stepDone(item: Incident, status: IncidentStatus): boolean {
    return INCIDENT_STATUSES.indexOf(item.status) >= INCIDENT_STATUSES.indexOf(status);
  }

  protected openIncident(id: string): void {
    this.selectedId.set(id);
    this.noteDraft.set('');
    this.drawerOpen.set(true);
  }

  protected advance(event: Event, item: Incident): void {
    event.stopPropagation();
    const next = nextIncidentStatus(item.status);
    if (!next) return;
    this.rows.update((rows) => moveIncident(rows, item.id, next, this.clock()));
  }

  protected onDrag(event: DragEventArgs): void {
    const row = event.data?.[0] as { Id?: string; Status?: string } | undefined;
    const id = String(row?.Id ?? '');
    const status = String(row?.Status ?? '');
    if (!id || !isIncidentStatus(status)) return;
    this.rows.update((rows) => moveIncident(rows, id, status, this.clock()));
  }

  protected addNote(): void {
    const item = this.selected();
    if (!item || !this.noteDraft().trim()) return;
    const author = this.session.user()?.name ?? t('incidentMe');
    this.rows.update((rows) => addIncidentNote(rows, item.id, this.noteDraft(), author, this.clock()));
    this.noteDraft.set('');
    this.notice.success(t('incidentNoteAdded'));
  }

  protected resolveSelected(): void {
    const item = this.selected();
    if (!item) return;
    this.rows.update((rows) => moveIncident(rows, item.id, 'resolved', this.clock()));
    this.notice.success(t('incidentResolved'));
  }

  protected reopen(): void {
    const item = this.selected();
    if (!item) return;
    this.rows.update((rows) => reopenIncident(rows, item.id, this.clock()));
    this.notice.success(t('incidentReopened'));
  }

  protected openCreate(): void {
    this.tried.set(false);
    this.draftTitle.set('');
    this.draftSeverity.set('high');
    this.draftOwner.set('');
    this.createOpen.set(true);
  }

  protected nameError(): string {
    localeSignal();
    if (!this.tried()) return '';
    return incidentNameIssue(this.draftTitle()) ? t('incidentNameShort') : '';
  }

  protected saveIncident(): void {
    this.tried.set(true);
    if (incidentNameIssue(this.draftTitle())) {
      this.createModal()?.reject();
      return;
    }
    const owner = this.draftOwner();
    nextCode += 1;
    this.rows.update((rows) =>
      createIncident(
        rows,
        { title: this.draftTitle(), severity: this.draftSeverity(), ownerId: owner || null },
        this.clock(),
        nextCode,
      ),
    );
    this.createOpen.set(false);
    this.tab.set('board');
    this.filter.set('all');
    this.notice.success(t('incidentCreated'));
  }

  protected read(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected readSeverity(event: Event): IncidentSeverity {
    const value = this.read(event);
    return isIncidentSeverity(value) ? value : 'high';
  }
}
