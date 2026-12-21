import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { BentoSpotlightDirective } from '../../shared/motion/bento-spotlight.directive';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { StaggerDirective } from '../../shared/motion/stagger.directive';
import { LivePulseComponent } from '../../shared/motion/live-pulse';
import { KpiStatCardComponent } from '../../shared/ui/kpi-stat/kpi-stat';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageStatusComponent } from '../../shared/ui/page-status/page-status';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { SfCardComponent } from '../../shared/sf/sf-card/sf-card';
import { SfChartComponent, SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SfListViewComponent } from '../../shared/sf/sf-listview/sf-listview';
import { statusToneMap } from '../../shared/ui/badge';
import { HomeStore } from './data';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    PageStatusComponent,
    KpiStatCardComponent,
    SectionCardComponent,
    StatusBadgeComponent,
    SfCardComponent,
    SfChartComponent,
    SfListViewComponent,
    BentoSpotlightDirective,
    MotionWrapperComponent,
    StaggerDirective,
    LivePulseComponent,
    RouterLink,
  ],
  template: `
    <app-page-workspace asideMode="split" [asideTitle]="copy().homeToday" persistKey="home" [asideSubtitle]="copy().homeTodayLead">
      <div head>
        <app-page-head
          [title]="copy().homeTitle"
          [description]="copy().homeLead"
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().homeTitle }]"
        >
          <app-live-pulse [label]="copy().homeReady" />
        </app-page-head>
      </div>
      <div kpi class="pw-kpi-grid-4" appStagger>
        <app-kpi-stat [title]="copy().homeOpen" [value]="store.openCount()" [hint]="copy().homeOpenHint" accent="info" layout="icon-end" iconCss="e-icons e-edit" trendValue="+3" trendDirection="up" [trendLabel]="copy().homeVsLastWeek" [progress]="48" [sparklineData]="openSpark" [delay]="0" />
        <app-kpi-stat [title]="copy().homeDone" [value]="store.doneCount()" [hint]="copy().homeDoneHint" accent="success" layout="icon-end" iconCss="e-icons e-check" [badge]="copy().homeTarget" badgeTone="success" trendValue="+6" trendDirection="up" [progress]="76" [sparklineData]="doneSpark" [delay]="45" />
        <app-kpi-stat [title]="copy().homeReview" [value]="store.reviewCount()" [hint]="copy().homeReviewHint" accent="warning" layout="icon-start" iconCss="e-icons e-clock" trendValue="-1" trendDirection="down" [progress]="22" [sparklineData]="reviewSpark" sparklineType="Line" [delay]="90" />
        <app-kpi-stat [title]="copy().homeTeam" [value]="store.teamCount()" [hint]="copy().homeTeamHint" accent="violet" layout="stack" iconCss="e-icons e-people" [trendValue]="copy().homeStable" trendDirection="flat" [sparklineData]="teamSpark" sparklineType="Column" [delay]="135" />
      </div>
      <div main>
        <app-page-status
          [loading]="store.loading()"
          [error]="store.error()"
          skeleton="card"
          [skeletonCount]="3"
          (retry)="store.load()"
        >
          <div class="home-grid">
            <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [refreshKey]="store.chart().length">
              <app-sf-card class="home-card" [title]="copy().homeChart" motion="none" appBentoSpotlight>
                <app-sf-chart [series]="chartSeries()" height="260px" motion="none" />
              </app-sf-card>
            </app-motion-wrapper>
            <app-section-card [title]="copy().homeActivity" [subtitle]="copy().homeActivityLead" [badge]="copy().homeLive" badgeTone="success" glowTone="good" [delay]="70" [refreshKey]="store.activities().length">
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
      <div aside>
        @for (item of store.today(); track item.title) {
          <a class="today-row" routerLink="/records">
            <strong>{{ item.title }}</strong>
            <span class="fine">{{ item.owner }}</span>
            <app-status-badge [label]="item.status" [value]="item.status" [toneMap]="toneMap" />
          </a>
        }
      </div>
    </app-page-workspace>
  `,
  styles: `
    .home-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: var(--space-4, var(--space-4)); }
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
    @media (max-width: 900px) {
      .home-grid { grid-template-columns: 1fr; }
    }
  `,
})
export class HomePage implements OnInit {
  protected readonly store = inject(HomeStore);
  protected readonly toneMap = statusToneMap;
  protected readonly copy = computed(() => {
    localeSignal();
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
    };
  });
  protected readonly openSpark = [6, 8, 7, 11, 9, 14, 18];
  protected readonly doneSpark = [20, 24, 22, 30, 28, 36, 42];
  protected readonly reviewSpark = [9, 8, 11, 7, 8, 6, 6];
  protected readonly teamSpark = [8, 8, 9, 9, 9, 9, 9];
  protected readonly activityItems = computed(() =>
    this.store.activities().map((item) => ({ id: item.id, text: item.title, tooltip: item.when })),
  );
  protected readonly chartSeries = computed<SfChartSeriesConfig[]>(() => {
    localeSignal();
    return [
      { type: 'Column', dataSource: this.store.chart(), xName: 'x', yName: 'opened', name: t('homeOpened'), fill: '#3154cc' },
      { type: 'Spline', dataSource: this.store.chart(), xName: 'x', yName: 'closed', name: t('homeClosed'), fill: '#14b8a6' },
    ];
  });

  ngOnInit(): void {
    this.store.load();
  }
}
