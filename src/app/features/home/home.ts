import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { SessionService } from '../../core/session';
import { CountUpDirective } from '../../shared/motion/count-up';
import { BentoSpotlightDirective } from '../../shared/motion/bento-spotlight.directive';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { LivePulseComponent } from '../../shared/motion/live-pulse';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageStatusComponent } from '../../shared/ui/page-status/page-status';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { StatGridComponent } from '../../shared/ui/stat/stat-grid';
import { StatSparkComponent } from '../../shared/ui/stat/variants/stat-spark';
import { SfCardComponent } from '../../shared/sf/sf-card/sf-card';
import { SfChartComponent, SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SfListViewComponent } from '../../shared/sf/sf-listview/sf-listview';
import { statusToneMap } from '../../shared/ui/badge';
import { HomeStore } from './data';
import { homeChange, homeCountText } from './home-model';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    PageStatusComponent,
    StatGridComponent,
    StatSparkComponent,
    SectionCardComponent,
    StatusBadgeComponent,
    SfCardComponent,
    SfChartComponent,
    SfListViewComponent,
    BentoSpotlightDirective,
    CountUpDirective,
    MotionWrapperComponent,
    LivePulseComponent,
    RouterLink,
  ],
  template: `
    <app-page-workspace>
      <div head>
        <app-page-head
          [title]="greeting()"
          [description]="summary()"
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().homeTitle }]"
        >
          <app-live-pulse [label]="copy().homeReady" />
        </app-page-head>
      </div>
      <div kpi>
        <app-stat-grid>
          <app-stat-spark
            [label]="copy().homeOpen"
            [value]="openText()"
            [data]="openSpark"
            [change]="openChange()"
            [changeLabel]="copy().homeVsLastWeek"
            [detail]="openProgress()"
            [hint]="copy().homeOpenHint"
            icon="e-icons e-edit"
            iconPosition="end"
            accent="primary"
            [index]="0"
          />
          <app-stat-spark
            [label]="copy().homeDone"
            [value]="doneText()"
            [data]="doneSpark"
            [change]="doneChange()"
            [changeLabel]="copy().homeVsLastWeek"
            [detail]="doneProgress()"
            [hint]="copy().homeDoneHint"
            icon="e-icons e-check"
            iconPosition="end"
            accent="good"
            [index]="1"
          />
          <app-stat-spark
            [label]="copy().homeReview"
            [value]="reviewText()"
            [data]="reviewSpark"
            type="Line"
            [change]="reviewChange()"
            [changeLabel]="copy().homeVsLastWeek"
            [detail]="reviewProgress()"
            [hint]="copy().homeReviewHint"
            [invertTone]="true"
            icon="e-icons e-clock"
            iconPosition="start"
            accent="amber"
            [index]="2"
          />
          <app-stat-spark
            [label]="copy().homeTeam"
            [value]="teamText()"
            [data]="teamSpark"
            type="Column"
            [change]="teamChange()"
            [changeLabel]="copy().homeStable"
            [hint]="copy().homeTeamHint"
            icon="e-icons e-people"
            iconPosition="start"
            accent="violet"
            [index]="3"
          />
        </app-stat-grid>
      </div>
      <div main>
        <app-page-status
          [loading]="store.loading()"
          [error]="store.error()"
          skeleton="card"
          [skeletonCount]="3"
          (retry)="store.load()"
        >
          <div class="home-bento">
            <div class="home-span-8">
              <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [refreshKey]="store.chart().length">
                <app-sf-card class="home-card" [title]="copy().homeChart" motion="none" appBentoSpotlight>
                  <app-sf-chart [series]="chartSeries()" height="260px" motion="none" />
                </app-sf-card>
              </app-motion-wrapper>
            </div>
            <app-section-card class="home-span-4" [title]="copy().homeBreakdown" [subtitle]="copy().homeBreakdownLead" [delay]="40" [refreshKey]="breakdown().length">
              <ul class="home-bars">
                @for (row of breakdown(); track row.id) {
                  <li class="ui-rise" [style.--i]="$index">
                    <div class="home-bars__head">
                      <span>{{ row.label }}</span>
                      <strong class="tabular-nums">{{ row.value }}</strong>
                    </div>
                    <div class="home-bars__track"><span [class]="'home-bars__fill tone-' + row.tone" [style.width.%]="row.percent"></span></div>
                  </li>
                }
              </ul>
            </app-section-card>
            <article class="home-next home-span-4 ui-lift ui-motion">
              <span class="home-next__eyebrow">{{ copy().homeNext }}</span>
              @if (store.today()[0]; as first) {
                <h3>{{ first.title }}</h3>
                <p class="fine">{{ first.owner }}</p>
              } @else {
                <p class="fine">{{ copy().homeNextEmpty }}</p>
              }
              <div class="home-next__metric">
                <strong class="tabular-nums" [appCountUp]="store.reviewCount()">{{ store.reviewCount() }}</strong>
                <span class="fine">{{ copy().homeReview }}</span>
              </div>
              <a class="home-next__cta ui-press ui-motion" routerLink="/records">{{ copy().homeOpenRecords }}</a>
            </article>
            <app-section-card class="home-span-4" [title]="copy().homeToday" [subtitle]="copy().homeTodayLead" [delay]="80">
              @for (item of store.today(); track item.title) {
                <a class="today-row" routerLink="/records">
                  <strong>{{ item.title }}</strong>
                  <span class="fine">{{ item.owner }}</span>
                  <app-status-badge [label]="item.status" [value]="item.status" [toneMap]="toneMap" />
                </a>
              }
            </app-section-card>
            <app-section-card class="home-span-4" [title]="copy().homeActivity" [subtitle]="copy().homeActivityLead" [badge]="copy().homeLive" badgeTone="success" glowTone="good" [delay]="70" [refreshKey]="store.activities().length">
              <ng-template #activityRow let-item>
                <div class="activity-row">
                  <strong>{{ item.text }}</strong>
                  <span class="fine">{{ item.tooltip }}</span>
                </div>
              </ng-template>
              <app-sf-listview [items]="activityItems()" [itemTemplate]="activityRow" cssClass="home-activity" motion="none" />
            </app-section-card>
          </div>
        </app-page-status>
      </div>
    </app-page-workspace>
  `,
  styles: `
    .home-bento { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--space-4); }
    .home-span-4 { grid-column: span 4; min-width: 0; }
    .home-span-8 { grid-column: span 8; min-width: 0; }
    .home-bars { display: grid; gap: var(--space-3-5); margin: 0; padding: 0; list-style: none; }
    .home-bars__head { display: flex; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-1-5); font-size: var(--text-sm); }
    .home-bars__track { height: 8px; border-radius: var(--radius-pill); background: var(--surface-track); overflow: hidden; }
    .home-bars__fill { display: block; height: 100%; border-radius: inherit; transform-origin: left center; animation: drawX calc(700ms * var(--ui-t)) var(--ease-inout-soft) calc(200ms * var(--ui-t)) both; }
    .home-bars__fill.tone-info { background: var(--primary-bright); }
    .home-bars__fill.tone-success { background: var(--good); }
    .home-bars__fill.tone-warning { background: var(--amber); }
    .home-next {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-width: 0;
      padding: var(--space-4);
      border: 1px solid color-mix(in srgb, var(--primary) 30%, var(--border-glass));
      border-radius: var(--radius-card);
      background:
        radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--ai-accent) 22%, transparent), transparent 60%),
        color-mix(in srgb, var(--primary) 16%, var(--surface-glass));
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
      box-shadow: var(--shadow-card);
    }
    .home-next__eyebrow { font-size: var(--text-xs); font-weight: 700; letter-spacing: var(--tracking-label); text-transform: uppercase; color: var(--muted); }
    .home-next h3 { margin: 0; font-size: var(--text-lg); line-height: var(--leading-tight); }
    .home-next p { margin: 0; }
    .home-next__metric { display: flex; align-items: baseline; gap: var(--space-2); margin-top: auto; }
    .home-next__metric strong { font-size: var(--text-2xl); line-height: 1.1; }
    .home-next__cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 40px;
      padding: 0 var(--space-4);
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-weight: 600;
      text-decoration: none;
    }
    .home-next__cta:hover { background: var(--primary-hover); }
    .home-card { min-width: 0; }
    .activity-row { display: flex; flex-direction: column; gap: var(--space-0-5); padding: var(--space-1) 0; }
    .today-row {
      display: grid;
      gap: var(--space-1);
      padding: var(--space-2-5) 0;
      border-bottom: 1px solid var(--line);
      color: inherit;
      text-decoration: none;
    }
    @media (max-width: 1100px) {
      .home-span-8 { grid-column: span 12; }
      .home-span-4 { grid-column: span 6; }
    }
    @media (max-width: 640px) {
      .home-span-4 { grid-column: span 12; }
    }
  `,
})
export class HomePage implements OnInit {
  protected readonly store = inject(HomeStore);
  protected readonly toneMap = statusToneMap;
  protected readonly copy = computed(() => {
    return {
      workspace: t('workspace'),
      homeTitle: t('homeTitle'),
      homeLead: t('homeLead'),
      homeToday: t('homeToday'),
      homeTodayLead: t('homeTodayLead'),
      homeReady: t('homeReady'),
      homeOpen: t('homeOpen'),
      homeOpenHint: t('homeOpenHint'),
      homeDone: t('homeDone'),
      homeDoneHint: t('homeDoneHint'),
      homeReview: t('homeReview'),
      homeReviewHint: t('homeReviewHint'),
      homeTeam: t('homeTeam'),
      homeTeamHint: t('homeTeamHint'),
      homeChart: t('homeChart'),
      homeActivity: t('homeActivity'),
      homeActivityLead: t('homeActivityLead'),
      homeLive: t('homeLive'),
      homeVsLastWeek: t('homeVsLastWeek'),
      homeTarget: t('homeTarget'),
      homeStable: t('homeStable'),
      homeBreakdown: t('homeBreakdown'),
      homeBreakdownLead: t('homeBreakdownLead'),
      homeNext: t('homeNext'),
      homeNextEmpty: t('homeNextEmpty'),
      homeOpenRecords: t('homeOpenRecords'),
    };
  });
  private readonly session = inject(SessionService);
  /** Time-of-day greeting with the signed-in name, like the Sylva overview heading. */
  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    const hello = hour < 12 ? t('homeGreetMorning') : hour < 17 ? t('homeGreetAfternoon') : t('homeGreetEvening');
    const name = this.session.user()?.name;
    return name ? `${hello}, ${name}` : hello;
  });
  /** One line under the greeting: today's date plus the two counts that need attention. */
  protected readonly summary = computed(() => {
    const locale = localeSignal();
    const date = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'th-TH', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }).format(new Date());
    return `${date} · ${t('homeReview')} ${this.store.reviewCount()} · ${t('homeOpen')} ${this.store.openCount()}`;
  });
  protected readonly breakdown = computed(() => {
    const rows = [
      { id: 'open', label: t('homeOpen'), value: this.store.openCount(), tone: 'info' },
      { id: 'done', label: t('homeDone'), value: this.store.doneCount(), tone: 'success' },
      { id: 'review', label: t('homeReview'), value: this.store.reviewCount(), tone: 'warning' },
    ];
    const total = rows.reduce((sum, row) => sum + row.value, 0) || 1;
    return rows.map((row) => ({ ...row, percent: Math.round((row.value / total) * 100) }));
  });
  protected readonly openSpark = [6, 8, 7, 11, 9, 14, 18];
  protected readonly doneSpark = [20, 24, 22, 30, 28, 36, 42];
  protected readonly reviewSpark = [9, 8, 11, 7, 8, 6, 6];
  protected readonly teamSpark = [8, 8, 9, 9, 9, 9, 9];
  protected readonly openText = computed(() => homeCountText(this.store.openCount()));
  protected readonly doneText = computed(() => homeCountText(this.store.doneCount()));
  protected readonly reviewText = computed(() => homeCountText(this.store.reviewCount()));
  protected readonly teamText = computed(() => homeCountText(this.store.teamCount()));
  protected readonly openChange = computed(() => homeChange(this.store.openCount(), 3));
  protected readonly doneChange = computed(() => homeChange(this.store.doneCount(), 6));
  protected readonly reviewChange = computed(() => homeChange(this.store.reviewCount(), -1));
  protected readonly teamChange = computed(() => homeChange(this.store.teamCount(), 0));
  protected readonly openProgress = computed(() => '48%');
  protected readonly doneProgress = computed(() => `${t('homeTarget')} · 76%`);
  protected readonly reviewProgress = computed(() => '22%');
  protected readonly activityItems = computed(() =>
    this.store.activities().map((item) => ({ id: item.id, text: item.title, tooltip: item.when })),
  );
  protected readonly chartSeries = computed<SfChartSeriesConfig[]>(() => {
    return [
      { type: 'Column', dataSource: this.store.chart(), xName: 'x', yName: 'opened', name: t('homeOpened'), fill: '#3154cc' },
      { type: 'Spline', dataSource: this.store.chart(), xName: 'x', yName: 'closed', name: t('homeClosed'), fill: '#14b8a6' },
    ];
  });

  ngOnInit(): void {
    this.store.load();
  }
}
