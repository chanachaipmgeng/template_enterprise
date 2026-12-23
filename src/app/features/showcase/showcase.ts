import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AppearanceService } from '../../core/appearance';
import { ThemeService } from '../../core/theme.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfButtonGroupComponent, SfButtonGroupValue } from '../../shared/sf/sf-button-group/sf-button-group';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';
import { resolveShowcaseDemo, showcaseNavItems } from './demos';
import './embeds';
import {
  ShowcaseAssistScreen,
  ShowcaseBoardScreen,
  ShowcaseCalendarBlocksScreen,
  ShowcaseChartBlocksScreen,
  ShowcaseGridBlocksScreen,
  ShowcaseStatBlocksScreen,
  ShowcaseNotificationBlocksScreen,
  ShowcaseFilterBlocksScreen,
  ShowcaseListBlocksScreen,
  ShowcaseTileBlocksScreen,
  ShowcaseCardBlocksScreen,
  ShowcaseModalBlocksScreen,
  ShowcaseEmailBlocksScreen,
  ShowcaseInboxScreen,
  ShowcaseMonthCalendarScreen,
  ShowcaseTeamWorkspaceScreen,
  ShowcaseIncidentScreen,
  ShowcaseAiChatBlocksScreen,
  ShowcaseAiDialogBlocksScreen,
  ShowcaseAiPromptCardBlocksScreen,
  ShowcaseFaqBlocksScreen,
  ShowcaseSpotlightBlocksScreen,
  ShowcaseBudgetBoardBlocksScreen,
  ShowcaseDrawerScreen,
  ShowcaseEditorsScreen,
  ShowcaseFilesScreen,
  ShowcaseFormsScreen,
  ShowcaseGridScreen,
  ShowcaseHeadersScreen,
  ShowcaseInsightsScreen,
  ShowcaseIntakeScreen,
  ShowcaseKpiScreen,
  ShowcaseOrgChartScreen,
  ShowcasePaginationScreen,
  ShowcasePlanScreen,
  ShowcaseProfileScreen,
  ShowcaseReviewsScreen,
  ShowcaseScheduleScreen,
  ShowcaseSearchScreen,
  ShowcaseSurfaceScreen,
  ShowcaseWorkspaceScreen,
} from './screens';

@Component({
  selector: 'app-showcase-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    SfButtonComponent,
    SfButtonGroupComponent,
    ShowcaseFormsScreen,
    ShowcaseIntakeScreen,
    ShowcaseGridScreen,
    ShowcaseDrawerScreen,
    ShowcaseBoardScreen,
    ShowcaseScheduleScreen,
    ShowcasePlanScreen,
    ShowcaseOrgChartScreen,
    ShowcaseKpiScreen,
    ShowcaseInsightsScreen,
    ShowcaseWorkspaceScreen,
    ShowcaseFilesScreen,
    ShowcaseEditorsScreen,
    ShowcaseAssistScreen,
    ShowcaseProfileScreen,
    ShowcaseSurfaceScreen,
    ShowcaseHeadersScreen,
    ShowcaseSearchScreen,
    ShowcasePaginationScreen,
    ShowcaseReviewsScreen,
    ShowcaseChartBlocksScreen,
    ShowcaseCalendarBlocksScreen,
    ShowcaseGridBlocksScreen,
    ShowcaseStatBlocksScreen,
    ShowcaseNotificationBlocksScreen,
    ShowcaseFilterBlocksScreen,
    ShowcaseListBlocksScreen,
    ShowcaseTileBlocksScreen,
    ShowcaseCardBlocksScreen,
    ShowcaseModalBlocksScreen,
    ShowcaseEmailBlocksScreen,
    ShowcaseInboxScreen,
    ShowcaseMonthCalendarScreen,
    ShowcaseTeamWorkspaceScreen,
    ShowcaseIncidentScreen,
    ShowcaseAiChatBlocksScreen,
    ShowcaseAiDialogBlocksScreen,
    ShowcaseAiPromptCardBlocksScreen,
    ShowcaseFaqBlocksScreen,
    ShowcaseSpotlightBlocksScreen,
    ShowcaseBudgetBoardBlocksScreen,
  ],
  template: `
    <app-page-workspace
      fit
      asideMode="left-nav"
      asideTitle="จอตัวอย่าง"
      asideSubtitle="หน้าจอที่ใช้จริง"
      [asideWidth]="248"
      [navItems]="demoNav"
      [activeNavId]="demo()"
      (activeNavChange)="openDemo($event)"
    >
      <div head>
        <app-page-head title="จอตัวอย่าง" [description]="demoLabel()" breadcrumb="พื้นที่ทำงาน">
          <app-sf-button-group
            aria-label="โหมดสี"
            [items]="themeItems"
            [value]="theme.theme()"
            (valueChange)="onTheme($event)"
          />
          <app-sf-button
            [content]="appearance.inspectorOpen() ? 'ปิดแผงปรับแต่ง' : 'ปรับแต่งหน้าตา'"
            variant="outline"
            size="small"
            iconCss="e-icons e-settings"
            [stateMotion]="true"
            (clicked)="appearance.toggleInspector()"
          />
        </app-page-head>
      </div>
      <div main>
        @for (frame of demoKey(); track frame.id) {
        <div class="kit ui-pop">
        @switch (demo()) {
          @case ('forms') {
            <app-showcase-forms-screen />
          }
          @case ('intake') {
            <app-showcase-intake-screen />
          }
          @case ('grid') {
            <app-showcase-grid-screen />
          }
          @case ('drawer') {
            <app-showcase-drawer-screen />
          }
          @case ('board') {
            <app-showcase-board-screen />
          }
          @case ('schedule') {
            <app-showcase-schedule-screen />
          }
          @case ('plan') {
            <app-showcase-plan-screen />
          }
          @case ('orgchart') {
            <app-showcase-orgchart-screen />
          }
          @case ('kpi') {
            <app-showcase-kpi-screen />
          }
          @case ('insights') {
            <app-showcase-insights-screen />
          }
          @case ('workspace') {
            <app-showcase-workspace-screen />
          }
          @case ('files') {
            <app-showcase-files-screen />
          }
          @case ('editors') {
            <app-showcase-editors-screen />
          }
          @case ('assist') {
            <app-showcase-assist-screen />
          }
          @case ('profile') {
            <app-showcase-profile-screen />
          }
          @case ('surface') {
            <app-showcase-surface-screen />
          }
          @case ('headers') {
            <app-showcase-headers-screen />
          }
          @case ('search') {
            <app-showcase-search-screen />
          }
          @case ('pagination') {
            <app-showcase-pagination-screen />
          }
          @case ('reviews') {
            <app-showcase-reviews-screen />
          }
          @case ('chart-blocks') {
            <app-showcase-chart-blocks-screen />
          }
          @case ('calendar-blocks') {
            <app-showcase-calendar-blocks-screen />
          }
          @case ('grid-blocks') {
            <app-showcase-grid-blocks-screen />
          }
          @case ('stat-blocks') {
            <app-showcase-stat-blocks-screen />
          }
          @case ('notification-blocks') {
            <app-showcase-notification-blocks-screen />
          }
          @case ('filter-blocks') {
            <app-showcase-filter-blocks-screen />
          }
          @case ('list-blocks') {
            <app-showcase-list-blocks-screen />
          }
          @case ('tile-blocks') {
            <app-showcase-tile-blocks-screen />
          }
          @case ('card-blocks') {
            <app-showcase-card-blocks-screen />
          }
          @case ('modal-blocks') {
            <app-showcase-modal-blocks-screen />
          }
          @case ('email-blocks') {
            <app-showcase-email-blocks-screen />
          }
          @case ('inbox') {
            <app-showcase-inbox-screen />
          }
          @case ('month-calendar') {
            <app-showcase-month-calendar-screen />
          }
          @case ('team') {
            <app-showcase-team-workspace-screen />
          }
          @case ('incidents') {
            <app-showcase-incident-screen />
          }
          @case ('ai-chat-blocks') {
            <app-showcase-ai-chat-blocks-screen />
          }
          @case ('ai-dialog-blocks') {
            <app-showcase-ai-dialog-blocks-screen />
          }
          @case ('ai-prompt-card-blocks') {
            <app-showcase-ai-prompt-card-blocks-screen />
          }
          @case ('faq-blocks') {
            <app-showcase-faq-blocks-screen />
          }
          @case ('spotlight-blocks') {
            <app-showcase-spotlight-blocks-screen />
          }
          @case ('budget-board-blocks') {
            <app-showcase-budget-board-blocks-screen />
          }
        }
        </div>
        }
      </div>
    </app-page-workspace>
  `,
  styles: `
    .kit { display: grid; gap: var(--space-3-5); min-width: 0; }
  `,
})
export class ShowcasePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly theme = inject(ThemeService);
  protected readonly appearance = inject(AppearanceService);

  protected readonly demo = signal(resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo')));
  /** One-item list so the screen wrapper is re-created (and replays its entrance) when the demo changes. */
  protected readonly demoKey = computed(() => [{ id: this.demo() }]);
  protected readonly demoNav: AsideNavItem[] = showcaseNavItems();
  protected readonly themeItems = [
    { value: 'light', text: 'สว่าง' },
    { value: 'dark', text: 'มืด' },
  ];

  constructor() {
    // The main column scrolls on its own on desktop, so a new screen starts at the top instead of mid-way.
    effect(() => {
      this.demo();
      untracked(() => this.host.nativeElement.querySelector('.ws-aside__main')?.scrollTo({ top: 0 }));
    });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const raw = params.get('demo');
      const id = resolveShowcaseDemo(raw);
      this.demo.set(id);
      if (raw && raw !== id) {
        void this.router.navigate(['/showcase', id], { replaceUrl: true });
      }
    });
  }

  protected openDemo(id: string): void {
    if (id === this.demo()) return;
    void this.router.navigate(['/showcase', id]);
  }

  protected onTheme(value: SfButtonGroupValue): void {
    if (value === 'light' || value === 'dark') this.theme.applyTheme(value);
  }

  protected demoLabel(): string {
    return this.demoNav.find((item) => item.id === this.demo())?.description ?? 'เลือกหน้าจากเมนูซ้าย';
  }
}
