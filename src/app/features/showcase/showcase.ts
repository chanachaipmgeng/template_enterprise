import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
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
  ],
  template: `
    <app-page-workspace
      asideMode="left-nav"
      asideTitle="จอตัวอย่าง"
      asideSubtitle="หน้าจอที่ใช้จริง"
      [asideWidth]="248"
      [navItems]="demoNav"
      [activeNavId]="demo()"
      (activeNavChange)="openDemo($event)"
    >
      <div head>
        <app-page-head title="จอตัวอย่าง" [description]="demoLabel()" breadcrumb="พื้นที่ทำงาน" />
      </div>
      <div main class="kit">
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

  protected readonly demo = signal(resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo')));
  protected readonly demoNav: AsideNavItem[] = showcaseNavItems();

  constructor() {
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

  protected demoLabel(): string {
    return this.demoNav.find((item) => item.id === this.demo())?.description ?? 'เลือกหน้าจากเมนูซ้าย';
  }
}
