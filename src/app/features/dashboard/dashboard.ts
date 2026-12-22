import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { exportCsv } from '../../core/file-download';
import { localeSignal, t } from '../../core/i18n';
import { ShellNotice } from '../../core/shell-notice';
import { ThemeService } from '../../core/theme.service';
import { chartPalette } from '../../shared/sf/chart-template';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfChartComponent, type SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SF_CHART_STACK_PROVIDERS } from '../../shared/sf/sf-chart/sf-chart.providers';
import { BreakdownActionComponent } from '../../shared/ui/budget-board/breakdown-action';
import { BudgetBoardComponent } from '../../shared/ui/budget-board/budget-board';
import {
  formatBudget,
  parseSelection,
  serializeSelection,
} from '../../shared/ui/budget-board/budget-board-model';
import { ChartCardComponent } from '../../shared/ui/chart/chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../../shared/ui/chart/chart-legend';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageStatusComponent } from '../../shared/ui/page-status/page-status';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { StatCardComponent } from '../../shared/ui/stat/stat-card';
import { StatGoalComponent } from '../../shared/ui/stat/variants/stat-goal';
import { StatGridComponent } from '../../shared/ui/stat/stat-grid';
import { STAT_ACCENT_PALETTE, changeOf, type StatAccent } from '../../shared/ui/stat/stat-model';
import { DEFAULT_CATEGORIES } from './dashboard.data';
import { budgetStats, cardItems, monthlyRows, spentOf, summaryRows } from './dashboard-model';
import { DashboardStore } from './store';

/**
 * Budget dashboard. One selection (which categories count) drives everything on the page: the toggle cards and the dark
 * breakdown panel (`app-budget-board`), the KPI row and the monthly chart. The selection lives in the URL as `?cats=a,b`
 * (`?cats=` is none), so a link opens the same view. Without it the first visit starts from `DEFAULT_CATEGORIES`.
 */
@Component({
  selector: 'app-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    PageStatusComponent,
    BudgetBoardComponent,
    BreakdownActionComponent,
    StatGridComponent,
    StatCardComponent,
    StatGoalComponent,
    ChartCardComponent,
    ChartLegendComponent,
    SfChartComponent,
    SfButtonComponent,
  ],
  providers: [...SF_CHART_STACK_PROVIDERS],
  template: `
    <app-page-workspace>
      <div head>
        <app-page-head
          [title]="copy().title"
          [description]="copy().lead"
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().title }]"
        />
      </div>
      <div main>
        <app-page-status [error]="store.error()" (retry)="store.load()">
          <div class="dash">
            <app-budget-board
              [items]="items()"
              [selected]="selected()"
              (selectedChange)="select($event)"
              [heading]="copy().heading"
              [subheading]="copy().subheading"
              [loading]="store.loading()"
            >
              <div boardTools>
                <app-sf-button variant="flat" size="small" [content]="copy().selectAll" [disabled]="store.loading() || allOn()" (clicked)="selectAll()" />
                <app-sf-button variant="flat" size="small" [content]="copy().clear" [disabled]="store.loading() || stats().count === 0" (clicked)="clearAll()" />
              </div>
              <app-breakdown-action boardAction [label]="copy().cta" [disabled]="stats().count === 0" (pressed)="exportSummary()" />
              <p boardNote>{{ copy().note }}</p>
            </app-budget-board>

            @if (!store.loading()) {
              @defer (on viewport) {
                <app-stat-grid>
                  <app-stat-card
                    [label]="copy().kpiBudget"
                    [value]="money(stats().planned)"
                    [detail]="stats().shareOfAll + '% ' + copy().kpiOfAll"
                    [hint]="copy().kpiBudgetHint"
                    icon="e-icons e-chart"
                    accent="primary"
                    [index]="0"
                  />
                  <app-stat-card
                    [label]="copy().kpiSpent"
                    [value]="money(stats().spent)"
                    [change]="spentChange()"
                    [invertTone]="true"
                    changePlacement="caption"
                    [changeLabel]="copy().vsPrev"
                    icon="e-icons e-clock"
                    accent="amber"
                    [index]="1"
                  />
                  <app-stat-card
                    [label]="copy().kpiRemaining"
                    [value]="money(stats().remaining)"
                    [detail]="stats().remainingPercent + '% ' + copy().kpiOfSelected"
                    icon="e-icons e-circle-check"
                    accent="good"
                    [index]="2"
                  />
                  <app-stat-goal
                    [title]="copy().kpiGoal"
                    [current]="stats().spent"
                    [target]="stats().planned"
                    [currentText]="money(stats().spent)"
                    [targetText]="money(stats().planned)"
                    [ofLabel]="copy().kpiGoalOf"
                    [accent]="goalAccent()"
                    [index]="3"
                  />
                </app-stat-grid>
              } @placeholder {
                <div class="dash-hold"></div>
              }

              @defer (on viewport) {
                <app-chart-card [title]="copy().chartTitle" [subtitle]="copy().chartLead" [showAction]="false">
                  @if (stats().count === 0) {
                    <p class="dash-empty ui-pop" role="status">{{ copy().chartEmpty }}</p>
                  } @else {
                    <app-sf-chart [series]="series()" [primaryYAxis]="yAxis()" [options]="chartOptions()" height="300px" motion="none" />
                  }
                  <app-chart-legend cardFooter position="bottom" [items]="legend()" [interactive]="false" />
                </app-chart-card>
              } @placeholder {
                <div class="dash-hold dash-hold--chart"></div>
              }
            }
          </div>
        </app-page-status>
      </div>
    </app-page-workspace>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .dash { display: grid; gap: var(--space-5); min-width: 0; }
    .dash-hold { min-height: 7rem; }
    .dash-hold--chart { min-height: 22rem; }
    .dash-empty { display: grid; place-items: center; min-height: 300px; margin: 0; color: var(--muted); text-align: center; }
  `,
})
export class DashboardPage implements OnInit {
  protected readonly store = inject(DashboardStore);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly notice = inject(ShellNotice);
  private readonly theme = inject(ThemeService);

  protected readonly copy = computed(() => ({
    workspace: t('workspace'),
    title: t('budTitle'),
    lead: t('budLead'),
    heading: t('budHeading'),
    subheading: t('budSubheading'),
    selectAll: t('budSelectAll'),
    clear: t('budClear'),
    cta: t('budCta'),
    note: t('budNote'),
    chartTitle: t('budChartTitle'),
    chartLead: t('budChartLead'),
    chartEmpty: t('budChartEmpty'),
    kpiBudget: t('budKpiBudget'),
    kpiBudgetHint: t('budKpiBudgetHint'),
    kpiSpent: t('budKpiSpent'),
    kpiRemaining: t('budKpiRemaining'),
    kpiGoal: t('budKpiGoal'),
    kpiGoalOf: t('budKpiGoalOf'),
    kpiOfAll: t('budKpiOfAll'),
    kpiOfSelected: t('budKpiOfSelected'),
    vsPrev: t('budKpiVsPrev'),
  }));

  // --- Selection, kept in the URL as ?cats=a,b -------------------------------------------------------------------
  /** The raw `cats` value: `null` when the URL has none, `''` when every card is off. */
  private readonly rawCats = signal<string | null>(this.route.snapshot.queryParamMap.get('cats'));
  private readonly ids = computed(() => this.store.categories().map((category) => category.id as string));
  protected readonly selected = computed<ReadonlySet<string>>(() => parseSelection(this.rawCats(), this.ids(), DEFAULT_CATEGORIES));
  protected readonly allOn = computed(() => this.ids().length > 0 && this.selected().size === this.ids().length);
  // --- Everything below reads `selected` ------------------------------------------------------------------------
  protected readonly items = computed(() => (localeSignal(), cardItems(this.store.categories(), t)));
  protected readonly stats = computed(() => budgetStats(this.store.categories(), this.selected()));
  protected readonly spentChange = computed(() => {
    const stats = this.stats();
    return stats.count === 0 ? null : changeOf(stats.lastMonth, stats.prevMonth);
  });
  protected readonly goalAccent = computed<StatAccent>(() => {
    const used = this.stats().usedPercent;
    return used >= 90 ? 'bad' : used >= 75 ? 'amber' : 'primary';
  });

  private readonly monthLabels = computed(() => {
    const tag = localeSignal() === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB';
    const year = this.store.year();
    return this.store.months().map((month) => new Intl.DateTimeFormat(tag, { month: 'short' }).format(new Date(year, month, 1)));
  });

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));
  private colorOf(tone: StatAccent): string {
    return this.palette()[STAT_ACCENT_PALETTE[tone]]!;
  }

  /** Unselected categories are left out of `series`, not hidden, so the chart redraws cleanly. */
  protected readonly series = computed<SfChartSeriesConfig[]>(() => {
    const rows = monthlyRows(this.store.categories(), this.selected(), this.monthLabels());
    return this.store
      .categories()
      .filter((category) => this.selected().has(category.id))
      .map((category) => ({
        type: 'StackingColumn' as const,
        dataSource: rows,
        xName: 'x',
        yName: category.id,
        name: t(category.labelKey),
        fill: this.colorOf(category.tone),
      }));
  });

  protected readonly yAxis = computed(() => ({ labelFormat: '฿{value}K', minimum: 0 }));
  protected readonly chartOptions = computed(() => ({
    legend: { visible: false },
    tooltip: { enable: true, format: '${series.name}: ฿${point.y}K' },
  }));

  protected readonly legend = computed<ChartLegendItem[]>(() =>
    this.store
      .categories()
      .filter((category) => this.selected().has(category.id))
      .map((category) => ({
        id: category.id,
        label: t(category.labelKey),
        color: this.colorOf(category.tone),
        value: formatBudget(spentOf(category)),
      })),
  );

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.rawCats.set(params.get('cats'));
    });
  }

  ngOnInit(): void {
    this.store.load();
  }

  protected money(value: number): string {
    return formatBudget(value);
  }

  protected select(next: ReadonlySet<string>): void {
    const raw = serializeSelection(next, this.ids());
    this.rawCats.set(raw);
    // เขียน URL ตรงๆ ไม่ผ่าน router เพราะนี่ไม่ใช่การเปลี่ยนหน้า (ไม่เล่นการเปลี่ยนหน้า ไม่ค้างอินพุต) และไม่เพิ่มประวัติ
    const params = new URLSearchParams(this.location.path().split('?')[1] ?? '');
    params.set('cats', raw);
    this.location.replaceState(this.location.path().split('?')[0], params.toString().replace(/%2C/g, ','), history.state);
  }

  protected selectAll(): void {
    this.select(new Set(this.ids()));
  }

  protected clearAll(): void {
    this.select(new Set());
  }

  protected exportSummary(): void {
    const rows = summaryRows(this.store.categories(), this.selected(), (category) => t(category.labelKey));
    if (rows.length === 0) return;
    exportCsv(
      rows,
      [
        { field: 'category', headerText: t('budColCategory') },
        { field: 'planned', headerText: t('budColPlanned') },
        { field: 'spent', headerText: t('budColSpent') },
        { field: 'remaining', headerText: t('budColRemaining') },
      ],
      'budget-summary',
    );
    this.notice.success(t('budExported'));
  }
}
