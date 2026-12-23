import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { localeSignal, t, type MessageKey } from '../../core/i18n';
import { SessionService } from '../../core/session';
import { ShellNotice } from '../../core/shell-notice';
import {
  CalendarLeaveTimelineComponent,
  CalendarQuickViewComponent,
  CalendarTodoListComponent,
  CardMediaComponent,
  ChartAreaGradientComponent,
  ChartRevenueBarComponent,
  ContentCardComponent,
  HeaderProfileTabsComponent,
  ListChatsComponent,
  ListFilesComponent,
  ListMessagesComponent,
  ListTasksCheckComponent,
  ListTasksIconsComponent,
  PageStatusComponent,
  PageWorkspaceComponent,
  SectionCardComponent,
  SpotlightCompactComponent,
  SpotlightEventsComponent,
  StatCardComponent,
  changeOf,
  startOfDay,
  type HeaderAction,
  type HeaderActionEvent,
  type HeaderTab,
  type ListFile,
  type ListIconTask,
  type ListMessage,
  type SpotlightItem,
} from '../../shared/ui';
import type { CalendarEvent } from '../../shared/ui/calendar/calendar-model';
import type { PortalKpi, PortalStory } from './portal.data';
import { clockLabel, greetingSlot } from './portal-model';
import { PortalStore } from './store';

const GREETING_KEY = {
  morning: 'portalGreetMorning',
  afternoon: 'portalGreetAfternoon',
  evening: 'portalGreetEvening',
} as const;

/**
 * Employee desk: a sample of a real product home, built only from the shared blocks.
 * The profile header, attendance figures, leave calendar, notices, chats, approvals and pay charts
 * all read one mock snapshot. Tabs switch the body; the header stays.
 */
@Component({
  selector: 'app-portal-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageStatusComponent,
    HeaderProfileTabsComponent,
    StatCardComponent,
    CalendarLeaveTimelineComponent,
    CalendarQuickViewComponent,
    CalendarTodoListComponent,
    SpotlightCompactComponent,
    SpotlightEventsComponent,
    ListChatsComponent,
    ListTasksCheckComponent,
    ListMessagesComponent,
    ListFilesComponent,
    ListTasksIconsComponent,
    ChartAreaGradientComponent,
    ChartRevenueBarComponent,
    SectionCardComponent,
    ContentCardComponent,
    CardMediaComponent,
  ],
  template: `
    <app-page-workspace>
      <div head>
        <app-header-profile-tabs
          [name]="greeting()"
          [subtitle]="subtitle()"
          [personId]="session.user()?.id ?? ''"
          [tabs]="tabs()"
          [(tab)]="tab"
          [actions]="actions()"
          (action)="onAction($event)"
        />
      </div>
      <div main>
        <app-page-status
          [loading]="store.loading()"
          [error]="store.error()"
          skeleton="card"
          [skeletonCount]="4"
          (retry)="store.load()"
        >
          <div class="portal-bento">
            @if (tab() === 'home') {
              <app-spotlight-events
                class="portal-span-12"
                [items]="store.banners()"
                [heading]="copy().banner"
                (ctaClicked)="openNotice($event)"
              />
              <h2 class="portal-span-12 portal-heading">{{ copy().todaySummary }}</h2>
              <app-stat-card class="portal-span-4" [label]="copy().leaveToday" [value]="leaveTodayText()" [detail]="copy().leaveTodayDetail" icon="e-icons e-user" accent="violet" [index]="0" />
              <app-stat-card class="portal-span-4" [label]="copy().clockToday" [value]="clockTodayText()" [detail]="copy().clockTodayDetail" icon="e-icons e-clock" accent="teal" [index]="1" />
              <app-stat-card class="portal-span-4" [label]="copy().pendingToday" [value]="pendingText()" [detail]="copy().pendingTodayDetail" icon="e-icons e-edit" accent="amber" [index]="2" />

              <section class="portal-span-8 portal-news-block">
                <h2 class="portal-heading">{{ copy().news }} <span class="tabular-nums">{{ store.news().length }}</span></h2>
                <div class="portal-news">
                  @for (story of store.news(); track story.id; let i = $index) {
                    <app-content-card [title]="story.title" [text]="story.text" [index]="i">
                      <app-card-media media ratio="16 / 9" glyph="doc" [tone]="story.tone" />
                      <p class="ui-note">{{ story.meta }}</p>
                      <button foot type="button" class="e-btn e-outline ui-press" (click)="openStory(story, 'news')">{{ copy().newsOpen }}</button>
                    </app-content-card>
                  }
                </div>
              </section>
              <app-section-card class="portal-span-4" [title]="copy().timeSummary" [subtitle]="copy().timeSummaryLead">
                <ul class="portal-facts">
                  @for (fact of timeFacts(); track fact.id) {
                    <li>
                      <span>{{ fact.label }}</span>
                      <strong class="tabular-nums">{{ fact.value }}</strong>
                    </li>
                  }
                </ul>
              </app-section-card>

              @if (store.activity(); as activity) {
                <app-content-card class="portal-span-8" layout="split-start" [title]="activity.title" [text]="activity.text">
                  <app-card-media media [fill]="true" glyph="sparkle" [tone]="activity.tone" />
                  <p eyebrow class="ui-eyebrow">{{ copy().activity }}</p>
                  <p class="ui-note">{{ activity.meta }}</p>
                  <button foot type="button" class="e-btn e-primary ui-press" (click)="openStory(activity, 'event')">{{ copy().activityOpen }}</button>
                </app-content-card>
              }
              <app-section-card class="portal-span-4" [title]="copy().menu" [subtitle]="copy().menuLead">
                <div class="portal-links">
                  @for (link of homeMenu(); track link.id) {
                    <button type="button" class="e-btn ui-press" (click)="openShortcut(link.route)">{{ link.label }}</button>
                  }
                </div>
              </app-section-card>

              <app-calendar-quick-view
                class="portal-span-12"
                [title]="copy().schedule"
                [subtitle]="copy().scheduleLead"
                [events]="shiftRows()"
                [(selected)]="day"
                (eventSelect)="openShift($event)"
              />
            }

            @if (tab() === 'overview') {
            @for (kpi of store.kpis(); track kpi.id; let i = $index) {
              <app-stat-card
                class="portal-span-2"
                [label]="label(kpi.labelKey)"
                [value]="kpi.value"
                [detail]="label(kpi.detailKey)"
                [change]="change(kpi)"
                changePlacement="top"
                [invertTone]="kpi.invert"
                [icon]="kpi.icon"
                [accent]="kpi.accent"
                [index]="i"
              />
            }
            }

            @if (tab() === 'overview' || tab() === 'leave') {
              <app-calendar-leave-timeline
                class="portal-span-8"
                [title]="copy().leaveTitle"
                [subtitle]="copy().leaveLead"
                [leaves]="store.leaves()"
                [(selected)]="day"
              />
              @if (tab() === 'leave') {
                <app-calendar-todo-list
                  class="portal-span-4"
                  [title]="copy().todoTitle"
                  [subtitle]="copy().todoLead"
                  [(tasks)]="store.tasks"
                  [(selected)]="day"
                />
              } @else {
                <app-spotlight-compact
                  class="portal-span-4"
                  [items]="store.notices()"
                  [heading]="copy().notices"
                  (ctaClicked)="openNotice($event)"
                />
              }
            }

            @if (tab() === 'overview') {
              <app-section-card class="portal-span-4" [title]="copy().chats" [subtitle]="copy().chatsLead">
                <app-list-chats [label]="copy().chats" [(items)]="store.chats" [(activeId)]="chatId" />
              </app-section-card>
              <app-section-card class="portal-span-4" [title]="copy().approvals" [subtitle]="copy().approvalsLead">
                <app-list-tasks-check [label]="copy().approvals" [items]="store.approvals()" [(selectedIds)]="picked" />
              </app-section-card>
              <app-section-card class="portal-span-4" [title]="copy().timeTitle" [subtitle]="copy().timeLead" [badge]="clockBadge()" [badgeTone]="clockedAt() ? 'success' : 'warning'">
                <app-list-messages [label]="copy().timeTitle" [items]="punchRows()" (opened)="openPunch($event)" />
              </app-section-card>

              @defer (on viewport) {
                <app-chart-area-gradient
                  class="portal-span-7"
                  [title]="copy().otTitle"
                  [subtitle]="copy().otLead"
                  [labels]="store.otLabels()"
                  [metrics]="store.otMetrics()"
                />
              } @placeholder {
                <div class="portal-hold portal-span-7"></div>
              }
              @defer (on viewport) {
                <app-chart-revenue-bar
                  class="portal-span-5"
                  [title]="copy().payTitle"
                  [subtitle]="copy().payLead"
                  [rows]="store.payRows()"
                  [currentLabel]="copy().payNow"
                  [previousLabel]="copy().payPrev"
                  [deltaLabel]="copy().payDelta"
                  unit="฿"
                />
              } @placeholder {
                <div class="portal-hold portal-span-5"></div>
              }

              <app-section-card class="portal-span-5" [title]="copy().docsTitle" [subtitle]="copy().docsLead">
                <app-list-files [label]="copy().docsTitle" [items]="store.files()" (opened)="openFile($event)" />
              </app-section-card>
              <app-content-card class="portal-span-7" layout="stack" [title]="copy().mediaHeading" [text]="copy().mediaNote">
                <app-card-media media ratio="21 / 8" glyph="compass" tone="violet" />
                <p eyebrow class="ui-eyebrow">{{ copy().mediaEyebrow }}</p>
                <button foot type="button" class="e-btn e-primary ui-press" (click)="playIntro()">{{ copy().mediaPlay }}</button>
              </app-content-card>
            }

            @if (tab() === 'docs') {
              <app-section-card class="portal-span-12" [title]="copy().shortcuts" [subtitle]="copy().shortcutsLead">
                <div class="portal-links">
                  @for (link of shortcuts(); track link.id) {
                    <button type="button" class="e-btn ui-press" (click)="openShortcut(link.route)">{{ link.label }}</button>
                  }
                </div>
              </app-section-card>
              <app-section-card class="portal-span-7" [title]="copy().docsTitle" [subtitle]="copy().docsLead">
                <app-list-files [label]="copy().docsTitle" [items]="store.files()" (opened)="openFile($event)" />
              </app-section-card>
              <app-section-card class="portal-span-5" [title]="copy().formsTitle" [subtitle]="copy().formsLead">
                <app-list-tasks-icons [label]="copy().formsTitle" [items]="store.forms()" (opened)="openForm($event)" />
              </app-section-card>
            }
          </div>
        </app-page-status>
      </div>
    </app-page-workspace>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .portal-bento {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--space-4);
      align-items: stretch;
      min-width: 0;
    }
    .portal-bento > * { min-width: 0; }
    .portal-bento > app-content-card { height: 100%; }
    .portal-span-2 { grid-column: span 2; }
    .portal-span-4 { grid-column: span 4; }
    .portal-span-5 { grid-column: span 5; }
    .portal-span-7 { grid-column: span 7; }
    .portal-span-8 { grid-column: span 8; }
    .portal-span-12 { grid-column: span 12; }
    .portal-hold { min-height: 18rem; }
    .portal-links { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .portal-heading { margin: 0; color: var(--ink); font-size: var(--text-md); font-weight: 700; }
    .portal-news-block { display: grid; align-content: start; gap: var(--space-3); min-width: 0; }
    .portal-news { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); min-width: 0; }
    .portal-news > app-content-card { height: 100%; }
    .portal-facts { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .portal-facts li {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-2) 0;
      border-bottom: 1px solid var(--line);
      color: var(--muted);
      font-size: var(--text-sm);
    }
    .portal-facts strong { color: var(--ink); }
    @media (max-width: 640px) {
      .portal-news { grid-template-columns: 1fr; }
    }
    @media (max-width: 1100px) {
      .portal-span-2 { grid-column: span 4; }
      .portal-span-4 { grid-column: span 6; }
      .portal-span-5,
      .portal-span-7,
      .portal-span-8 { grid-column: span 12; }
    }
    @media (max-width: 640px) {
      .portal-span-2 { grid-column: span 6; }
      .portal-span-4 { grid-column: span 12; }
    }
  `,
})
export class PortalPage implements OnInit {
  protected readonly store = inject(PortalStore);
  protected readonly session = inject(SessionService);
  private readonly notice = inject(ShellNotice);
  private readonly router = inject(Router);

  protected readonly tab = signal<string>('home');
  protected readonly day = signal<Date | null>(startOfDay(new Date()));
  protected readonly chatId = signal<string | null>(null);
  protected readonly picked = signal<readonly string[]>([]);
  protected readonly clockedAt = signal('');

  protected readonly greeting = computed(() => {
    localeSignal();
    const name = this.session.user()?.name ?? '';
    return `${t(GREETING_KEY[greetingSlot(new Date().getHours())])} ${name}`.trim();
  });

  protected readonly subtitle = computed(() => {
    localeSignal();
    const id = this.store.employeeId();
    const team = this.store.team();
    return [id, team].filter(Boolean).join(' · ');
  });

  protected readonly clockBadge = computed(() => {
    localeSignal();
    const at = this.clockedAt();
    return at ? `${t('portalTimeDone')} ${at}` : t('portalTimePending');
  });

  protected readonly punchRows = computed<ListMessage[]>(() => {
    localeSignal();
    return this.store.punches().map((punch) => ({
      id: punch.id,
      title: punch.kind === 'in' ? t('portalPunchIn') : t('portalPunchOut'),
      text: clockLabel(new Date(punch.at)),
      at: punch.at,
      read: true,
    }));
  });

  protected readonly copy = computed(() => (localeSignal(), {
    leaveTitle: t('portalLeaveTitle'),
    leaveLead: t('portalLeaveLead'),
    todoTitle: t('portalTodoTitle'),
    todoLead: t('portalTodoLead'),
    notices: t('portalNotices'),
    chats: t('portalChats'),
    chatsLead: t('portalChatsLead'),
    approvals: t('portalApprovals'),
    approvalsLead: t('portalApprovalsLead'),
    otTitle: t('portalOtTitle'),
    otLead: t('portalOtLead'),
    payTitle: t('portalPayTitle'),
    payLead: t('portalPayLead'),
    payNow: t('portalPayNow'),
    payPrev: t('portalPayPrev'),
    payDelta: t('portalPayDelta'),
    timeTitle: t('portalTimeTitle'),
    timeLead: t('portalTimeLead'),
    docsTitle: t('portalDocsTitle'),
    docsLead: t('portalDocsLead'),
    formsTitle: t('portalFormsTitle'),
    formsLead: t('portalFormsLead'),
    mediaTitle: t('portalMediaTitle'),
    mediaEyebrow: t('portalMediaEyebrow'),
    mediaHeading: t('portalMediaHeading'),
    mediaNote: t('portalMediaNote'),
    mediaPlay: t('portalMediaPlay'),
    shortcuts: t('portalShortcuts'),
    shortcutsLead: t('portalShortcutsLead'),
    banner: t('portalBanner'),
    todaySummary: t('portalTodaySummary'),
    news: t('portalNews'),
    activity: t('portalActivity'),
    leaveToday: t('portalLeaveToday'),
    leaveTodayDetail: t('portalLeaveTodayDetail'),
    clockToday: t('portalClockToday'),
    clockTodayDetail: t('portalClockTodayDetail'),
    pendingToday: t('portalPendingToday'),
    pendingTodayDetail: t('portalPendingTodayDetail'),
    newsOpen: t('portalNewsOpen'),
    timeSummary: t('portalTimeSummary'),
    timeSummaryLead: t('portalTimeSummaryLead'),
    activityOpen: t('portalActivityOpen'),
    menu: t('portalMenu'),
    menuLead: t('portalMenuLead'),
    schedule: t('portalSchedule'),
    scheduleLead: t('portalScheduleLead'),
  }));

  protected readonly tabs = computed<HeaderTab[]>(() => (localeSignal(), [
    { id: 'home', label: t('portalTabHome') },
    { id: 'overview', label: t('portalTabOverview') },
    { id: 'leave', label: t('portalTabLeave') },
    { id: 'docs', label: t('portalTabDocs') },
  ]));

  protected readonly actions = computed<HeaderAction[]>(() => (localeSignal(), [
    { id: 'clock', label: this.clockedAt() ? t('portalClocked') : t('portalClockIn'), variant: 'primary', icon: 'e-icons e-clock' },
    { id: 'leave', label: t('portalRequestLeave'), variant: 'outline' },
  ]));

  protected readonly shortcuts = computed(() => {
    localeSignal();
    const links = [
      { id: 'records', label: t('navRecords'), route: '/records' },
      { id: 'dashboard', label: t('navDashboard'), route: '/dashboard' },
      { id: 'home', label: t('navHome'), route: '/home' },
    ];
    const role = this.session.role();
    if (role === 'admin' || role === 'lead') links.push({ id: 'settings', label: t('navSettings'), route: '/settings' });
    return links;
  });

  ngOnInit(): void {
    this.store.load();
  }

  protected label(key: string): string {
    return t(key as MessageKey);
  }

  protected change(kpi: PortalKpi) {
    return changeOf(kpi.current, kpi.previous);
  }

  protected leaveTodayText(): string {
    return String(this.store.leaveToday());
  }

  protected clockTodayText(): string {
    return this.clockedAt() ? '1' : '0';
  }

  protected pendingText(): string {
    return String(this.store.approvals().length);
  }

  protected readonly timeFacts = computed(() => {
    localeSignal();
    return this.store.timeFacts().map((fact) => ({ ...fact, label: t(fact.labelKey as MessageKey) }));
  });

  protected readonly shiftRows = computed<CalendarEvent[]>(() => {
    localeSignal();
    return this.store.shifts().map((event) => ({
      ...event,
      title: event.id === 'meet-today' ? t('portalMeetingTitle') : t('portalShiftTitle'),
    }));
  });

  protected readonly homeMenu = computed(() => {
    localeSignal();
    return [
      { id: 'guide', label: t('portalMenuGuide'), route: '/showcase' },
      { id: 'wiki', label: t('portalMenuWiki'), route: '/catalog' },
      { id: 'forms', label: t('portalMenuForms'), route: '/records' },
    ];
  });

  protected onAction(event: HeaderActionEvent): void {
    if (event.id === 'clock') this.clockIn();
    if (event.id === 'leave') this.notice.info(t('portalLeaveRequested'));
  }

  protected clockIn(): void {
    if (this.clockedAt()) {
      this.notice.info(t('portalAlreadyClocked'));
      return;
    }
    const now = new Date();
    const at = clockLabel(now);
    this.clockedAt.set(at);
    this.store.punches.update((rows) => [{ id: 'today-in', kind: 'in', at: now.toISOString() }, ...rows]);
    this.notice.success(`${t('portalClockedIn')} ${at}`);
  }

  protected openNotice(item: SpotlightItem): void {
    this.notice.info(item.title);
  }

  protected openPunch(item: ListMessage): void {
    this.notice.info(`${item.title} ${item.text}`);
  }

  protected openFile(file: ListFile): void {
    this.notice.info(`${t('portalFileOpened')} ${file.name}`);
  }

  protected openForm(form: ListIconTask): void {
    this.notice.info(`${t('portalFormOpened')} ${form.title}`);
  }

  protected playIntro(): void {
    this.notice.info(t('portalMediaPlayed'));
  }

  protected openShortcut(route: string): void {
    void this.router.navigateByUrl(route);
  }

  protected openStory(story: PortalStory, kind: 'news' | 'event'): void {
    this.notice.info(`${t(kind === 'news' ? 'portalNewsOpened' : 'portalActivityOpened')} ${story.title}`);
  }

  protected openShift(event: CalendarEvent): void {
    this.notice.info(`${event.title} ${event.start}–${event.end}`);
  }
}
