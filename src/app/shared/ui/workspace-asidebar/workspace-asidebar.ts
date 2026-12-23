import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { t } from '../../../core/i18n';
import { TabScrollerDirective } from '../../motion/tab-scroller.directive';
import { SfBadgeComponent } from '../../sf/sf-badge/sf-badge';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfTooltipComponent } from '../../sf/sf-tooltip/sf-tooltip';
import { BadgeTone } from '../badge';

export type AsideBadgeTone = 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'secondary';

export interface AsideNavItem {
  id: string;
  /** Preferred label. `text` remains for older callers. */
  label?: string;
  text?: string;
  description?: string;
  icon?: string;
  badge?: string | number | null;
  badgeTone?: AsideBadgeTone;
  /** When any item has a group, the list draws a heading before each run of that group. */
  group?: string;
  groupLabel?: string;
}

export type WorkspaceAsideMode = 'right' | 'left-nav' | 'split' | 'none';

@Component({
  selector: 'app-workspace-asidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTooltipComponent, SfBadgeComponent, SfButtonComponent, TabScrollerDirective],
  template: `
    <div
      class="ws-aside"
      [class.ws-aside--left-nav]="resolvedMode() === 'left-nav'"
      [class.ws-aside--right]="resolvedMode() === 'right'"
      [class.ws-aside--none]="resolvedMode() === 'none'"
      [class.is-fit]="fit()"
      [class.is-collapsed]="resolvedMode() === 'right' && asideCollapsed()"
      [style.--ws-aside-w]="asideWidthCss()"
      [style.--ws-pane-h]="paneHeight() ? paneHeight() + 'px' : null"
    >
      @if (resolvedMode() === 'left-nav') {
        <aside class="ws-subnav" [attr.aria-label]="asideTitle() || tx().subnav">
          @if (asideTitle()) {
            <div class="ws-subnav__head">
              <span class="ws-subnav__title">{{ asideTitle() }}</span>
              @if (asideSubtitle()) {
                <span class="ws-subnav__sub">{{ asideSubtitle() }}</span>
              }
            </div>
          }
          @if (navSearch()) {
            <label class="ws-subnav__search">
              <span class="ui-visually-hidden">{{ searchPlaceholder() }}</span>
              <input
                class="e-input"
                type="search"
                [value]="navQuery()"
                [placeholder]="searchPlaceholder()"
                (input)="onNavQuery($event)"
              />
            </label>
          }
          <nav class="ws-subnav__list" appTabScroller role="tablist">
            @for (row of visibleNav(); track row.kind === 'group' ? 'g:' + row.id : row.item.id) {
              @if (row.kind === 'group') {
                <p class="ws-subnav__group" role="presentation">{{ row.label }}</p>
              } @else {
                <button
                  type="button"
                  role="tab"
                  class="ws-subnav__item"
                  [class.is-active]="activeNavId() === row.item.id"
                  [attr.aria-selected]="activeNavId() === row.item.id"
                  (click)="selectNav(row.item.id)"
                >
                  @if (row.item.icon) {
                    <span [class]="row.item.icon + ' ws-subnav__icon'" aria-hidden="true"></span>
                  }
                  <span class="ws-subnav__body">
                    <span class="truncate ws-subnav__label">{{ itemLabel(row.item) }}</span>
                    @if (row.item.description) {
                      <span class="ws-subnav__desc">{{ row.item.description }}</span>
                    }
                  </span>
                  @if (row.item.badge !== undefined && row.item.badge !== null && row.item.badge !== '') {
                    <app-sf-badge [text]="'' + row.item.badge" [tone]="badgeTone(row.item)" motion="none" />
                  }
                </button>
              }
            }
            @if (navSearch() && navItems().length > 0 && visibleCount() === 0) {
              <p class="ui-note ws-subnav__empty">{{ searchEmpty() }}</p>
            }
          </nav>
          <div class="ws-subnav__extra">
            <ng-content select="[asideFooter]" />
          </div>
        </aside>
      }

      <div class="ws-aside__main" #mainPane>
        <ng-content select="[main]" />
        <ng-content />
      </div>

      @if (resolvedMode() === 'right') {
        @if (collapsible() && asideCollapsed()) {
          <button type="button" class="ws-aside__expand-tab" (click)="toggleAside()" [attr.aria-label]="tx().openPanel + ' ' + (asideTitle() || '')">
            <span class="e-icons e-chevron-left" aria-hidden="true"></span>
            <span>{{ asideTitle() || tx().short }}</span>
          </button>
        }
        <aside class="ws-aside__panel" [class.is-collapsed]="asideCollapsed()" [class.is-mobile-expanded]="mobileExpanded()" [attr.aria-label]="asideTitle() || tx().label">
          <button type="button" class="ws-aside__mobile-bar" [attr.aria-expanded]="mobileExpanded()" (click)="mobileExpanded.update((open) => !open)">
            <span class="ws-aside__mobile-titles">
              <strong>{{ asideTitle() || tx().extra }}</strong>
              @if (asideSubtitle()) {
                <span>{{ asideSubtitle() }}</span>
              }
            </span>
            <span class="ws-aside__mobile-pill">{{ mobileExpanded() ? tx().hide : tx().more }}</span>
          </button>
          @if (asideTitle() || collapsible()) {
            <header class="ws-aside__panel-head">
              <div class="ws-aside__panel-titles">
                @if (asideTitle()) {
                  <h3 class="ws-aside__panel-title">{{ asideTitle() }}</h3>
                }
                @if (asideSubtitle()) {
                  <p class="ws-aside__panel-sub">{{ asideSubtitle() }}</p>
                }
              </div>
              <div class="ws-aside__panel-actions">
                <ng-content select="[asideActions]" />
                @if (collapsible()) {
                  <app-sf-tooltip [content]="tx().collapse" position="BottomCenter">
                    <app-sf-button
                      variant="flat"
                      cssClass="e-round e-small e-icon-btn"
                      iconCss="e-icons e-chevron-right"
                      [attr.aria-label]="tx().collapseLong"
                      [title]="tx().collapseLong"
                      [stateMotion]="true"
                      (clicked)="toggleAside()"
                    />
                  </app-sf-tooltip>
                }
              </div>
            </header>
          }
          <div class="ws-aside__panel-body">
            <ng-content select="[aside]" />
          </div>
        </aside>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ws-aside {
      position: relative;
      display: grid;
      gap: var(--space-3-5);
      min-width: 0;
      align-items: start;
    }
    .ws-aside--right {
      grid-template-columns: minmax(0, 1fr) var(--ws-aside-w, 280px);
      transition:
        grid-template-columns var(--ui-dur-layout) var(--ui-ease-layout),
        gap var(--ui-dur-layout) var(--ui-ease-layout);
    }
    .ws-aside--right.is-collapsed { grid-template-columns: minmax(0, 1fr) 0px; gap: 0; }
    .ws-aside--left-nav { grid-template-columns: var(--ws-aside-w, 224px) minmax(0, 1fr); }
    .ws-aside--none { grid-template-columns: minmax(0, 1fr); }
    .ws-aside__main { min-width: 0; display: flex; flex-direction: column; gap: var(--space-3); }
    .ws-aside__panel,
    .ws-subnav {
      min-width: 0;
      border-radius: var(--radius-card);
      border: 1px solid var(--border-glass);
      background: var(--surface-glass);
      box-shadow: var(--shadow-card);
    }
    .ws-aside__panel {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition:
        opacity var(--ui-dur-layout) var(--ui-ease-layout),
        border-color var(--ui-dur-layout) var(--ui-ease-layout),
        box-shadow var(--ui-dur-layout) var(--ui-ease-layout),
        visibility var(--ui-dur-layout) linear;
    }
    .ws-aside__panel.is-collapsed { opacity: 0; visibility: hidden; pointer-events: none; border-color: transparent; box-shadow: none; }
    .ws-aside__panel-head, .ws-subnav__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-3-5) var(--space-2-5);
      border-bottom: 1px solid var(--line);
    }
    .ws-subnav { display: flex; flex-direction: column; gap: var(--space-2-5); padding: var(--space-3-5) var(--space-2-5); overflow: auto; }
    .ws-subnav__head { padding: var(--space-0-5) var(--space-2-5) var(--space-2); flex-direction: column; align-items: flex-start; }
    .ws-subnav__title, .ws-aside__panel-title { margin: 0; font-size: var(--text-md); font-weight: 700; color: var(--ink); }
    .ws-subnav__sub, .ws-aside__panel-sub { margin: var(--space-0-5) 0 0; font-size: var(--text-sm); color: var(--muted); }
    .ws-aside__panel-actions { display: inline-flex; align-items: center; gap: var(--space-1-5); }
    .ws-aside__toggle {
      width: 28px; height: 28px; border-radius: var(--radius-xs); border: 1px solid var(--line);
      background: transparent; color: var(--muted); display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease), color var(--ui-dur) var(--ui-ease), border-color var(--ui-dur) var(--ui-ease);
    }
    .ws-aside__toggle:hover { background: color-mix(in srgb, var(--primary) 10%, transparent); color: var(--ink); }
    .ws-aside__panel-body { padding: var(--space-3) var(--space-3-5) var(--space-3-5); display: flex; flex-direction: column; gap: var(--space-3); overflow: auto; }
    .ws-aside__expand-tab {
      position: fixed; right: 14px; top: 50%; transform: translateY(-50%); z-index: var(--z-float);
      display: inline-flex; align-items: center; gap: var(--space-1-5); padding: var(--space-2) var(--space-3); border-radius: var(--radius-pill);
      border: 1px solid color-mix(in srgb, var(--primary) 38%, transparent);
      background: var(--surface-glass-strong); color: var(--ink); font: inherit; font-size: var(--text-sm); font-weight: 700; cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease), border-color var(--ui-dur) var(--ui-ease), box-shadow var(--ui-dur) var(--ui-ease);
    }
    .ws-aside__expand-tab:hover { border-color: var(--primary); box-shadow: var(--shadow-card-hover); }
    .ws-subnav__search { display: block; padding: 0 var(--space-1); }
    .ws-subnav__search input { width: 100%; }
    .ws-subnav__list { display: flex; flex-direction: column; gap: var(--space-1); }
    .ws-subnav__group {
      margin: var(--space-2) 0 0;
      padding: 0 var(--space-3);
      color: var(--muted);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
    }
    .ws-subnav__group:first-child { margin-top: 0; }
    .ws-subnav__empty { margin: var(--space-1) var(--space-3) 0; }
    .ws-subnav__item {
      position: relative; width: 100%; display: flex; align-items: center; gap: var(--space-2-5);
      padding: var(--space-2) var(--space-3); border-radius: var(--radius-nested); border: 1px solid transparent; background: transparent;
      color: var(--muted); font: inherit; text-align: left; cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease), border-color var(--ui-dur) var(--ui-ease), color var(--ui-dur) var(--ui-ease);
    }
    .ws-subnav__item:hover:not(.is-active) { background: color-mix(in srgb, var(--primary) 8%, transparent); color: var(--ink); }
    .ws-subnav__item.is-active {
      background: color-mix(in srgb, var(--primary) 14%, transparent);
      border-color: color-mix(in srgb, var(--primary) 34%, transparent);
      color: var(--ink);
    }
    .ws-subnav__item.is-active::before {
      content: ''; position: absolute; left: 3px; top: 22%; bottom: 22%; width: 3px; border-radius: var(--radius-pill); background: var(--primary);
    }
    .ws-subnav__icon { width: 16px; font-size: var(--text-md); text-align: center; flex: none; }
    .ws-subnav__body { min-width: 0; flex: 1; display: flex; flex-direction: column; }
    .ws-subnav__label { font-size: var(--text-sm); font-weight: 600; }
    .ws-subnav__desc { font-size: var(--text-xs); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ws-subnav__badge {
      flex: none; font-size: var(--text-xs); font-weight: 700; padding: 1px var(--space-2); border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--muted) 18%, transparent); color: var(--ink);
    }
    .ws-subnav__badge[data-tone='primary'] { color: var(--primary-bright); }
    .ws-subnav__badge[data-tone='success'] { color: var(--good); }
    .ws-subnav__badge[data-tone='warning'] { color: var(--amber); }
    .ws-subnav__badge[data-tone='danger'] { color: var(--bad); }
    .ws-aside__mobile-bar { display: none; width: 100%; align-items: center; justify-content: space-between; gap: var(--space-2-5); padding: var(--space-3) var(--space-3-5); border: 0; background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
    .ws-aside__mobile-titles { display: flex; flex-direction: column; gap: var(--space-0-5); min-width: 0; }
    .ws-aside__mobile-pill { font-size: var(--text-sm); font-weight: 600; color: var(--primary-bright); }
    @media (min-width: 1100px) {
      /* Keep the content at full width while the column narrows, so text does not reflow mid-slide. */
      .ws-aside--right .ws-aside__panel-head,
      .ws-aside--right .ws-aside__panel-body { min-width: calc(var(--ws-aside-w, 280px) - 2px); }
      /* Stick inside .shell-main (the page scrollport), not the document. */
      .ws-aside--right:not(.is-fit) .ws-aside__panel:not(.is-collapsed),
      .ws-aside--left-nav:not(.is-fit) .ws-subnav {
        position: sticky;
        top: 0;
        align-self: start;
        max-height: calc(100dvh - var(--shell-chrome-top, 96px) - var(--shell-main-pad, 16px) * 2);
        overflow: auto;
        overscroll-behavior: contain;
      }
      .ws-aside--left-nav:not(.is-fit) .ws-subnav__list {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
      }
    }
    /*
     * Fit: the workspace takes exactly the height of the scroll pane (see app-page-workspace), the menu and
     * the main column scroll on their own and the page itself never scrolls. Short or narrow windows fall
     * back to the normal flowing page.
     */
    @media (min-width: 1100px) and (min-height: 560px) {
      .ws-aside.is-fit {
        height: 100%;
        grid-template-rows: minmax(0, 1fr);
        align-items: stretch;
      }
      /* The padding and negative margin keep card shadows inside the scrolling box, so they are not clipped. */
      .ws-aside.is-fit .ws-aside__main {
        min-height: 0;
        overflow: hidden auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        scrollbar-width: thin;
        padding: var(--space-1-5);
        margin: calc(var(--space-1-5) * -1);
      }
      .ws-aside.is-fit .ws-subnav,
      .ws-aside.is-fit .ws-aside__panel {
        min-height: 0;
        max-height: 100%;
        overflow: hidden;
      }
      .ws-aside.is-fit .ws-subnav__list {
        flex: 0 1 auto;
        min-height: 0;
        overflow: hidden auto;
        scrollbar-width: thin;
      }
      .ws-aside.is-fit .ws-subnav__extra {
        flex: 1 1 0;
        min-height: 0;
        overflow: hidden auto;
        scrollbar-width: thin;
      }
      .ws-aside.is-fit .ws-aside__panel-body {
        flex: 1 1 auto;
        min-height: 0;
        scrollbar-width: thin;
      }
    }
    @media (max-width: 1099px) {
      .ws-aside--right, .ws-aside--left-nav { grid-template-columns: minmax(0, 1fr) !important; }
      .ws-aside--right .ws-aside__expand-tab, .ws-aside--right .ws-aside__panel-head { display: none; }
      .ws-aside--right .ws-aside__mobile-bar { display: flex; }
      .ws-aside--right .ws-aside__panel.is-collapsed {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        border-color: var(--border-glass);
        box-shadow: var(--shadow-card);
      }
      /* Expand in place: height and fade together rather than popping in. */
      .ws-aside--right .ws-aside__panel-body {
        max-height: 70vh;
        transition:
          max-height var(--ui-dur-layout) var(--ui-ease-layout),
          padding var(--ui-dur-layout) var(--ui-ease-layout),
          opacity var(--ui-dur-layout) var(--ui-ease-layout),
          visibility var(--ui-dur-layout) linear;
      }
      .ws-aside--right .ws-aside__panel:not(.is-mobile-expanded) .ws-aside__panel-body {
        max-height: 0;
        padding-block: 0;
        opacity: 0;
        overflow: hidden;
        visibility: hidden;
      }
      .ws-subnav__list { flex-direction: row; overflow-x: auto; }
      .ws-subnav__item { width: auto; flex: none; }
      .ws-subnav__desc { display: none; }
      .ws-subnav__group { margin: 0; padding: 0 var(--space-2); white-space: nowrap; align-self: center; }
    }
  `,
})
export class WorkspaceAsidebarComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly mode = input<WorkspaceAsideMode>('split');
  protected readonly tx = computed(() => {
    return {
      subnav: t('asideSubnav'),
      openPanel: t('asideOpenPanel'),
      short: t('asideShort'),
      label: t('asideLabel'),
      extra: t('asideExtra'),
      hide: t('asideHide'),
      more: t('asideMore'),
      collapse: t('asideCollapse'),
      collapseLong: t('asideCollapseLong'),
    };
  });

  readonly asideTitle = input('');
  readonly asideSubtitle = input('');
  readonly asideWidth = input<number | string>(280);
  /** Fill the height of the page pane and scroll the menu and main column separately (desktop only). */
  readonly fit = input(false);
  readonly collapsible = input(true);
  readonly defaultCollapsed = input(false);
  readonly persistKey = input('');
  readonly navItems = input<readonly AsideNavItem[]>([]);
  readonly activeNavId = input('');
  /** Show a name filter above the left nav. Off by default so existing callers stay unchanged. */
  readonly navSearch = input(false, { transform: booleanAttribute });
  readonly navSearchPlaceholder = input('');
  readonly navSearchEmpty = input('');
  readonly asideCollapsed = model(false);
  readonly activeNavChange = output<string>();

  protected readonly navQuery = signal('');
  protected readonly searchPlaceholder = computed(() => this.navSearchPlaceholder() || t('asideNavSearch'));
  protected readonly searchEmpty = computed(() => this.navSearchEmpty() || t('asideNavSearchEmpty'));
  protected readonly visibleNav = computed(() => {
    const query = this.navSearch() ? this.navQuery().trim().toLowerCase() : '';
    const items = this.navItems().filter((item) => {
      if (!query) return true;
      const haystack = `${item.label ?? ''} ${item.text ?? ''} ${item.description ?? ''} ${item.groupLabel ?? ''} ${item.id}`.toLowerCase();
      return haystack.includes(query);
    });
    const grouped = items.some((item) => !!item.group);
    if (!grouped) return items.map((item) => ({ kind: 'item' as const, item }));
    const rows: Array<{ kind: 'group'; id: string; label: string } | { kind: 'item'; item: AsideNavItem }> = [];
    let last = '';
    for (const item of items) {
      const group = item.group ?? '';
      if (group && group !== last) {
        rows.push({ kind: 'group', id: group, label: item.groupLabel || group });
        last = group;
      }
      rows.push({ kind: 'item', item });
    }
    return rows;
  });
  protected readonly visibleCount = computed(() => this.visibleNav().filter((row) => row.kind === 'item').length);

  /** Height of the scrolling main column in fit mode, exposed as `--ws-pane-h` so sticky side panels can size to it. */
  protected readonly paneHeight = signal(0);
  private readonly mainPane = viewChild<ElementRef<HTMLElement>>('mainPane');
  protected readonly mobileExpanded = signal(false);
  protected readonly resolvedMode = computed(() => (this.mode() === 'split' ? 'right' : this.mode()));
  protected readonly asideWidthCss = computed(() => {
    const width = this.asideWidth();
    return typeof width === 'number' ? `${width}px` : width;
  });

  private initializedKey = '__unset__';
  private readonly lastSavedByKey = new Map<string, boolean>();

  constructor() {
    effect((onCleanup) => {
      const pane = this.mainPane()?.nativeElement;
      if (!pane || !this.fit() || typeof ResizeObserver === 'undefined') {
        this.paneHeight.set(0);
        return;
      }
      const observer = new ResizeObserver(() => this.paneHeight.set(pane.clientHeight));
      observer.observe(pane);
      onCleanup(() => observer.disconnect());
    });

    effect(() => {
      const key = this.persistKey();
      const signature = `${key}|${this.defaultCollapsed()}`;
      if (this.initializedKey === signature) return;
      this.initializedKey = signature;
      if (key && typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(`md-aside:${key}`);
        if (saved === '1' || saved === '0') {
          const collapsed = saved === '1';
          this.lastSavedByKey.set(key, collapsed);
          this.asideCollapsed.set(collapsed);
          return;
        }
      }
      if (this.defaultCollapsed()) {
        this.asideCollapsed.set(true);
      }
    });

    effect(() => {
      const key = this.persistKey();
      const collapsed = this.asideCollapsed();
      if (!key || this.resolvedMode() !== 'right' || typeof localStorage === 'undefined') return;
      if (this.initializedKey !== `${key}|${this.defaultCollapsed()}`) return;
      if (this.lastSavedByKey.get(key) === collapsed) return;
      this.lastSavedByKey.set(key, collapsed);
      localStorage.setItem(`md-aside:${key}`, collapsed ? '1' : '0');
    });

    if (typeof window !== 'undefined') {
      const onKey = (event: KeyboardEvent) => {
        if (this.resolvedMode() !== 'right' || !this.collapsible()) return;
        if (!(event.ctrlKey || event.metaKey) || event.key !== '.') return;
        const tag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || (event.target as HTMLElement | null)?.isContentEditable) return;
        event.preventDefault();
        this.toggleAside();
      };
      window.addEventListener('keydown', onKey);
      this.destroyRef.onDestroy(() => window.removeEventListener('keydown', onKey));
    }
  }

  protected itemLabel(item: AsideNavItem): string {
    return item.label || item.text || item.id;
  }

  protected badgeTone(item: AsideNavItem): BadgeTone {
    return item.badgeTone ?? 'secondary';
  }

  protected selectNav(id: string): void {
    this.activeNavChange.emit(id);
  }

  protected onNavQuery(event: Event): void {
    this.navQuery.set((event.target as HTMLInputElement).value);
  }

  protected toggleAside(): void {
    this.asideCollapsed.update((collapsed) => !collapsed);
  }
}
