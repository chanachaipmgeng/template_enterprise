import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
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
  imports: [PageWorkspaceComponent, RouterOutlet, RouterLink, RouterLinkActive],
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
        <label class="cat-search">
          <span class="e-icons e-search" aria-hidden="true"></span>
          <input
            type="search"
            placeholder="ค้นหาคอมโพเนนต์"
            [value]="query()"
            (input)="onQuery($event)"
          />
        </label>

        <div class="cat-filters" role="group" aria-label="กรองสถานะ">
          @for (filter of filters(); track filter.id) {
            <button
              type="button"
              [class.is-active]="statusFilter() === filter.id"
              (click)="setStatus(filter.id)"
            >
              {{ filter.label }}
              <span>{{ filter.count }}</span>
            </button>
          }
        </div>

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

      <div main class="cat-main">
        <router-outlet />
      </div>
    </app-page-workspace>
  `,
  styles: `
    .cat-main { min-width: 0; }
    .cat-menu { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    .cat-search {
      display: flex; align-items: center; gap: 8px; padding: 8px 10px;
      border-radius: 12px; border: 1px solid var(--border-glass); background: var(--surface-track);
    }
    .cat-search input {
      width: 100%; border: 0; outline: 0; background: transparent; color: var(--ink); font: inherit; font-size: 13px;
    }
    .cat-filters { display: flex; flex-wrap: wrap; gap: 6px; }
    .cat-filters button {
      display: inline-flex; align-items: center; gap: 6px; border-radius: 999px;
      border: 1px solid var(--border-glass); background: transparent; color: var(--muted);
      font: inherit; font-size: 11px; font-weight: 700; padding: 4px 8px; cursor: pointer;
    }
    .cat-filters button.is-active { color: #fff; background: var(--primary); border-color: transparent; }
    .cat-empty { margin: 4px 2px; font-size: 12px; color: var(--muted); }
    .cat-group { border-top: 1px solid var(--line); padding-top: 8px; }
    .cat-group summary {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      cursor: pointer; font-size: 11px; font-weight: 700; letter-spacing: 0.04em;
      text-transform: uppercase; color: var(--muted); list-style: none;
    }
    .cat-group summary::-webkit-details-marker { display: none; }
    .cat-group__count { font-variant-numeric: tabular-nums; }
    .cat-group__items { display: flex; flex-direction: column; gap: 2px; margin-top: 6px; }
    .cat-item {
      display: flex; align-items: center; gap: 8px; min-width: 0; padding: 7px 8px;
      border-radius: 10px; color: var(--ink); text-decoration: none;
    }
    .cat-item.is-active { background: color-mix(in srgb, var(--primary) 16%, transparent); }
    .cat-item__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 600; }
    .cat-dot { width: 7px; height: 7px; border-radius: 99px; flex: none; background: var(--muted); }
    .cat-dot[data-status='wrapped'] { background: var(--good); }
    .cat-dot[data-status='partial'] { background: var(--amber); }
    .cat-preview {
      flex: none; font-size: 9px; font-weight: 800; letter-spacing: 0.04em;
      color: #1a1400; background: #ffe14a; border-radius: 999px; padding: 1px 5px;
    }
    @media (max-width: 1099px) {
      .cat-menu { max-height: 320px; overflow: auto; }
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
    return SF_CATALOG_GROUPS.map((group) => ({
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

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected setStatus(id: CatalogStatusFilter): void {
    this.statusFilter.set(id);
  }

  protected openOverview(): void {
    void this.router.navigate(['/catalog']);
  }
}
