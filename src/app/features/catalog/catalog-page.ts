import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { CatalogRouteMotionDirective } from '../../shared/motion/catalog-route-motion';
import { SfChip, SfChipsComponent } from '../../shared/sf/sf-chips/sf-chips';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { AsideNavItem } from '../../shared/ui/workspace-asidebar/workspace-asidebar';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import {
  type CatalogStatusFilter,
  SF_CATALOG,
  SF_CATALOG_GROUPS,
  catalogCounts,
} from './sf-catalog.registry';

@Component({
  selector: 'app-catalog-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageWorkspaceComponent, RouterOutlet, RouterLink, RouterLinkActive, CatalogRouteMotionDirective, SfTextboxComponent, SfChipsComponent],
  template: `
    <app-page-workspace
      asideMode="left-nav"
      asideTitle="แคตตาล็อก"
      [asideSubtitle]="asideSubtitle"
      [asideWidth]="300"
      [navItems]="overviewNav"
      [activeNavId]="onOverview() ? 'overview' : ''"
      (activeNavChange)="openOverview()"
    >
      <div asideFooter class="cat-menu">
        <app-sf-textbox
          [value]="query()"
          placeholder="ค้นหาคอมโพเนนต์"
          prependIcon="e-icons e-search"
          [showClearButton]="true"
          motion="none"
          (valueChange)="query.set($event)"
        />

        <app-sf-chips
          [chips]="filterChips()"
          [value]="statusSelection()"
          selection="Single"
          motion="none"
          aria-label="กรองสถานะ"
          (valueChange)="onStatusChips($event)"
        />

        @if (matchCount() === 0) {
          <p class="cat-empty">ไม่พบรายการที่ตรงกับคำค้น</p>
        } @else {
          @for (group of visibleGroups(); track group.id) {
            <details open class="cat-group">
              <summary>
                <span>{{ group.label }}</span>
                <span class="cat-group__count">{{ group.items.length }}</span>
              </summary>
              <div class="cat-group__items">
                @for (item of group.items; track item.id) {
                  <a
                    class="cat-item"
                    [routerLink]="['/catalog', item.id]"
                    routerLinkActive="is-active"
                    [attr.data-status]="item.status"
                  >
                    <span class="cat-dot" [attr.data-status]="item.status"></span>
                    <span class="cat-item__label">{{ item.label }}</span>
                    @if (item.preview) {
                      <span class="cat-preview">Preview</span>
                    }
                  </a>
                }
              </div>
            </details>
          }
        }
      </div>

      <div main class="cat-main" appCatalogRouteMotion>
        <router-outlet />
      </div>
    </app-page-workspace>
  `,
  styles: `
    .cat-main { min-width: 0; }
    .cat-menu { display: flex; flex-direction: column; gap: var(--space-3, var(--space-3)); min-width: 0; }
    .cat-empty { margin: var(--space-1) var(--space-0-5); font-size: var(--text-sm, 12.5px); color: var(--muted); }
    .cat-group { border-top: 1px solid var(--line); padding-top: var(--space-2, var(--space-2)); }
    .cat-group summary {
      display: flex; align-items: center; justify-content: space-between; gap: var(--space-2);
      cursor: pointer; font-size: var(--text-xs, 11px); font-weight: 700;
      letter-spacing: var(--tracking-label, 0.04em);
      text-transform: uppercase; color: var(--muted); list-style: none;
    }
    .cat-group summary::-webkit-details-marker { display: none; }
    .cat-group__count { font-variant-numeric: tabular-nums; }
    .cat-group__items { display: flex; flex-direction: column; gap: var(--space-0-5); margin-top: var(--space-1-5); }
    .cat-item {
      display: flex; align-items: center; gap: var(--space-2); min-width: 0; padding: var(--space-2) var(--space-2);
      border-radius: var(--radius-sm, 10px); color: var(--ink); text-decoration: none;
      transition:
        background-color var(--dur-fast, 180ms) var(--ease-crisp, ease),
        color var(--dur-fast, 180ms) var(--ease-crisp, ease);
    }
    .cat-item:hover { background: var(--surface-glass-hover); }
    .cat-item.is-active {
      background: color-mix(in srgb, var(--primary) 16%, transparent);
      box-shadow: inset 3px 0 0 var(--primary-bright);
    }
    .cat-item__label {
      min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-size: var(--text-sm); font-weight: 600;
    }
    .cat-dot { width: 7px; height: 7px; border-radius: var(--radius-pill); flex: none; background: var(--muted); }
    .cat-dot[data-status='wrapped'] { background: var(--good); }
    .cat-dot[data-status='partial'] { background: var(--amber); }
    .cat-preview {
      flex: none; font-size: var(--text-xs); font-weight: 800; letter-spacing: 0.04em;
      color: #1a1400; background: var(--amber); border-radius: var(--radius-pill); padding: 1px var(--space-1);
    }
    @media (max-width: 1099px) {
      .cat-menu { max-height: min(42vh, 360px); overflow: auto; }
    }
    @media (max-width: 640px) {
      .cat-menu { max-height: min(38vh, 280px); }
    }
  `,
})
export class CatalogPage {
  private readonly router = inject(Router);
  private readonly counts = catalogCounts();

  protected readonly asideSubtitle = `${this.counts.groups} กลุ่ม · ${this.counts.total} รายการ`;
  protected readonly overviewNav: readonly AsideNavItem[] = [
    { id: 'overview', label: 'ภาพรวม', description: `${this.counts.groups} กลุ่ม`, icon: 'e-icons e-home' },
  ];
  protected readonly query = signal('');
  protected readonly statusFilter = signal<CatalogStatusFilter>('all');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly activeId = computed(() => {
    const path = (this.url() ?? '').split('?')[0].split('#')[0];
    const match = /^\/catalog\/([^/]+)/.exec(path);
    return match?.[1] ? decodeURIComponent(match[1]) : '';
  });
  protected readonly onOverview = computed(() => this.activeId() === '');
  /** `?group=` from the nested sidebar narrows the aside list to one group. */
  protected readonly groupFilter = computed(() => {
    const raw = new URLSearchParams((this.url() ?? '').split('#')[0].split('?')[1] ?? '').get('group');
    return SF_CATALOG_GROUPS.some((group) => group.id === raw) ? raw : '';
  });

  protected readonly filterChips = computed<SfChip[]>(() =>
    this.filters().map((filter) => ({ value: filter.id, text: `${filter.label} ${filter.count}` })),
  );
  protected readonly statusSelection = computed(() => [this.statusFilter()]);

  protected readonly filters = computed(() => {
    const counts = catalogCounts();
    return [
      { id: 'all' as const, label: 'ทั้งหมด', count: counts.total },
      { id: 'wrapped' as const, label: 'Wrapped', count: counts.wrapped },
      { id: 'partial' as const, label: 'Partial', count: counts.partial },
      { id: 'missing' as const, label: 'Missing', count: counts.missing },
    ];
  });

  protected readonly visibleGroups = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.statusFilter();
    const only = this.groupFilter();
    return SF_CATALOG_GROUPS.filter((group) => !only || group.id === only).map((group) => ({
      id: group.id,
      label: group.label,
      items: SF_CATALOG.filter((item) => {
        if (item.group !== group.id) return false;
        if (status !== 'all' && item.status !== status) return false;
        if (!query) return true;
        return (
          item.label.toLowerCase().includes(query) ||
          item.id.includes(query) ||
          item.pkg.toLowerCase().includes(query)
        );
      }),
    })).filter((group) => group.items.length > 0);
  });

  protected readonly matchCount = computed(() =>
    this.visibleGroups().reduce((sum, group) => sum + group.items.length, 0),
  );

  protected onStatusChips(values: readonly string[]): void {
    const next = values[0];
    if (next === 'all' || next === 'wrapped' || next === 'partial' || next === 'missing') {
      this.statusFilter.set(next);
    }
  }

  protected openOverview(): void {
    void this.router.navigate(['/catalog']);
  }
}
