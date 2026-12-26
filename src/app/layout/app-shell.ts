import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { ToastComponent, ToastModule } from '@syncfusion/ej2-angular-notifications';
import { environment } from '../../environments/environment';
import { AppearanceService } from '../core/appearance';
import { t } from '../core/i18n';
import { isMotionReduced } from '../core/motion';
import { SHOW_CATALOG } from '../core/catalog-flag';
import { COMING_SOON_ROUTE, navForRole } from '../core/navigation';
import { SHOWCASE_DEMOS } from '../features/showcase/demos';
import { activeNavIds, navGroupsForRole } from './nav-groups';
import { NestedRail, type NestedRailLabels } from './nested-nav/nested-rail';
import { PreferencesService } from '../core/preferences';
import { safeReturnUrl } from '../core/return-url';
import { SessionService } from '../core/session';
import { ShellNotice, shellNoticeCssClass, shellNoticeTitle } from '../core/shell-notice';
import { ThemeService } from '../core/theme.service';
import { ViewportService } from '../core/viewport.service';
import { SfAppBarComponent } from '../shared/sf/sf-app-bar/sf-app-bar';
import { SfButtonComponent } from '../shared/sf/sf-button/sf-button';
import { AppearancePanelComponent } from '../shared/ui/appearance-panel/appearance-panel';
import { CommandPaletteComponent } from '../shared/ui/command-palette/command-palette';
import { COMMAND_SOURCES } from '../shared/ui/command-palette/command-sources';
import { ConfirmHostComponent } from '../shared/ui/confirm-dialog/confirm-host';
import { NotificationBellComponent } from '../shared/ui/notification/notification-bell';
import { NotificationPanelTabsComponent } from '../shared/ui/notification/variants/notification-panel-tabs';
import { ModalAccountComponent } from '../shared/ui/modal/variants/modal-account';
import { ModalFeedbackComponent } from '../shared/ui/modal/variants/modal-feedback';
import { NotificationCenter } from '../core/notification-center';
import type { NotificationActionEvent } from '../shared/ui/notification/notification-item';

interface PillRect {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
  /** First half of a liquid move: the leading edge races ahead while the trailing edge waits. */
  stretch?: boolean;
}

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, NestedRail, ToastModule, SfAppBarComponent, SfButtonComponent, CommandPaletteComponent, ConfirmHostComponent, AppearancePanelComponent, NotificationBellComponent, NotificationPanelTabsComponent, ModalAccountComponent, ModalFeedbackComponent],
  providers: [
    {
      provide: COMMAND_SOURCES,
      useValue: {
        showcase: SHOWCASE_DEMOS,
        catalog: () => import('../features/catalog/sf-catalog.registry').then((m) => m.SF_CATALOG),
      },
    },
  ],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShell implements AfterViewInit {
  protected readonly theme = inject(ThemeService);
  protected readonly appearance = inject(AppearanceService);
  protected readonly session = inject(SessionService);
  protected readonly viewport = inject(ViewportService);
  private readonly prefs = inject(PreferencesService);
  private readonly router = inject(Router);
  private readonly notice = inject(ShellNotice);
  protected readonly center = inject(NotificationCenter);
  private readonly bell = viewChild('bell', { read: ElementRef });
  protected readonly notifOpen = signal(false);
  private readonly toast = viewChild<ToastComponent>('toast');
  private readonly sideNav = viewChild<ElementRef<HTMLElement>>('sideNav');
  private readonly topNav = viewChild<ElementRef<HTMLElement>>('topNav');
  private readonly destroyRef = inject(DestroyRef);

  protected readonly collapsed = this.prefs.navCollapsed;
  /** Inset layout folds into a floating dock (Sylva) instead of narrowing to a rail. */
  /** Floating (Sylva overview): glass sidebar, transparent header, content straight on the aurora. */
  protected readonly floatingMode = computed(() => this.appearance.layout() === 'floating');
  protected readonly userMenuOpen = signal(false);
  protected readonly accountOpen = signal(false);
  protected readonly feedbackOpen = signal(false);
  protected readonly dockMode = computed(() => {
    const layout = this.appearance.layout();
    return !this.viewport.isMobile() && (layout === 'inset' || layout === 'floating');
  });
  protected readonly navFolded = computed(() => this.dockMode() && this.collapsed());
  protected readonly navCollapsed = computed(
    () => !this.viewport.isMobile() && !this.dockMode() && (this.collapsed() || this.appearance.layout() === 'rail'),
  );
  protected readonly navPill = signal<PillRect>({ x: 0, y: 0, width: 0, height: 0, ready: false });
  protected readonly topPill = signal<PillRect>({ x: 0, y: 0, width: 0, height: 0, ready: false });
  /** Rail and top layouts have no collapsible desktop nav, so the toggle only shows where it works. */
  protected readonly canToggleNav = computed(
    () =>
      this.viewport.isMobile() ||
      this.appearance.layout() === 'sidebar' ||
      this.appearance.layout() === 'inset' ||
      this.appearance.layout() === 'floating' ||
      this.appearance.layout() === 'nested',
  );
  /** Collapse button in the sidebar head; the nested layout keeps it on its icon rail, the top bar on its menu button. */
  protected readonly showNavToggle = computed(
    () => !this.viewport.isMobile() && this.canToggleNav() && !this.nestedMode(),
  );
  /** Two-layer sidebar (icon rail + link panel); phones fall back to the flat drawer. */
  protected readonly nestedMode = computed(() => !this.viewport.isMobile() && this.appearance.layout() === 'nested');
  private readonly showCatalog = inject(SHOW_CATALOG);
  protected readonly nestedGroups = computed(() => navGroupsForRole(this.session.role(), this.showCatalog));
  protected readonly activeNav = computed(() => activeNavIds(this.url(), this.nestedGroups()));
  /** Group opened by an icon click; cleared on navigation so layer 2 follows the page again. */
  private readonly browsedOverride = signal<string | null>(null);
  protected readonly browsedGroupId = computed(() => {
    const groups = this.nestedGroups();
    const wanted = this.browsedOverride() ?? this.activeNav().groupId;
    return groups.some((group) => group.id === wanted) ? wanted : (groups[0]?.id ?? '');
  });
  protected readonly browsedList = computed(() => this.nestedGroups().filter((group) => group.id === this.browsedGroupId()));
  protected readonly railLabels = computed<NestedRailLabels>(() => {
    return {
      nav: t('navGroupsLabel'),
      lock: this.copy().lockSession,
      signOut: this.copy().signOut,
      toggle: this.navCollapsed() ? this.copy().expandMenu : this.copy().collapseMenu,
    };
  });
  /** One-shot entrance choreography for the chrome (top bar, menu rows, dock); cleared after it plays. */
  protected readonly booting = signal(!isMotionReduced());
  protected readonly routeTick = signal(0);
  protected readonly paletteOpen = signal(false);
  /** Stays true after the first open so the inspector can animate out instead of being torn down. */
  protected readonly inspectorMounted = signal(false);
  protected readonly supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';
  protected readonly pillTracking = signal(false);
  private pillTrackUntil = 0;
  private pillTrackLoop = false;
  private liquidNext = false;
  private readonly liquidPending = new Map<
    WritableSignal<PillRect>,
    { timer: ReturnType<typeof setTimeout>; final: PillRect }
  >();
  private lastPath: string | null = null;
  private lastRouteIndex = -1;
  private resizeObserver?: ResizeObserver;
  protected readonly mobileOpen = signal(false);
  protected readonly toastPosition = { X: 'Right', Y: 'Bottom' };
  protected readonly sections = computed(() => navForRole(this.session.role(), this.showCatalog));
  protected readonly flatItems = computed(() => this.sections().flatMap((section) => section.items));
  /** Row order drives the staggered fade when the inset sidebar folds into the dock. */
  protected readonly navOrder = computed(() => new Map(this.flatItems().map((item, index) => [item.id, index])));
  protected readonly productName = environment.productName;
  protected readonly productMark = environment.productMark;
  protected readonly copy = computed(() => {
    return {
      skipToContent: t('skipToContent'),
      workspace: t('workspace'),
      darkMode: t('darkMode'),
      userMenu: t('userMenu'),
      signOut: t('signOut'),
      lockSession: t('lockSession'),
      account: t('modalAccountOpen'),
      feedback: t('modalFeedbackTitle'),
      openMenu: t('openMenu'),
      collapseMenu: t('collapseMenu'),
      expandMenu: t('expandMenu'),
      closeMenu: t('closeMenu'),
      toggleTheme: t('toggleTheme'),
      cycleTemplate: t('cycleTemplate'),
      commandPalette: t('commandPalette'),
      commandHint: t('commandHint'),
      appearanceOpen: t('appearanceOpen'),
      close: t('close'),
      navMain: t('navMain'),
    };
  });
  protected get skipLabel(): string { return this.copy().skipToContent; }
  protected get signOutLabel(): string { return this.copy().signOut; }
  protected get lockLabel(): string { return this.copy().lockSession; }
  protected get openMenuLabel(): string { return this.copy().openMenu; }
  protected get collapseMenuLabel(): string { return this.copy().collapseMenu; }
  protected get expandMenuLabel(): string { return this.copy().expandMenu; }
  protected get closeMenuLabel(): string { return this.copy().closeMenu; }
  protected get toggleThemeLabel(): string { return this.copy().toggleTheme; }
  protected get cycleTemplateLabel(): string { return this.copy().cycleTemplate; }
  protected get commandLabel(): string { return this.copy().commandPalette; }
  protected get commandHint(): string { return this.copy().commandHint; }
  protected get appearanceOpenLabel(): string { return this.copy().appearanceOpen; }
  protected get closeLabel(): string { return this.copy().close; }
  protected get navMainLabel(): string { return this.copy().navMain; }
  protected readonly pageTitle = computed(() => {
    const path = this.url().split('?')[0];
    const item = this.flatItems().find((entry) => path === entry.route || path.startsWith(`${entry.route}/`));
    if (item) return item.text;
    if (path === '/forbidden') return t('forbiddenTitle');
    if (path === COMING_SOON_ROUTE) return t('comingSoonTitle');
    return t('notFoundTitle');
  });
  protected readonly userMark = computed(() => (this.session.user()?.name ?? 'อ').slice(0, 1));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  constructor() {
    // The view transition snapshots before NavigationEnd, so the travel direction is set on start.
    this.router.events
      .pipe(
        filter((event): event is NavigationStart => event instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.setRouteDirection(event.url));
    this.prefs.density();
    if (this.booting()) {
      const bootTimer = setTimeout(() => this.booting.set(false), 1300);
      this.destroyRef.onDestroy(() => clearTimeout(bootTimer));
    }
    effect(() => {
      if (this.appearance.inspectorOpen()) untracked(() => this.inspectorMounted.set(true));
    });
    effect(() => {
      this.url();
      untracked(() => this.browsedOverride.set(null));
      this.syncRouteShift();
      this.scheduleIndicators(true);
    });
    effect(() => {
      this.collapsed();
      this.appearance.layout();
      // Only the nested layer 2 needs frame-by-frame tracking on a group swap; elsewhere it would
      // switch the pill's glide off (is-tracking) on every route that crosses a group.
      if (this.nestedMode()) this.browsedGroupId();
      this.viewport.isMobile();
      this.mobileOpen();
      this.trackIndicators();
    });
    this.theme.applyTheme(this.theme.theme());
    this.notice.bind((payload) => {
      if (!this.prefs.noticesEnabled() && payload.type !== 'error') return;
      const type = payload.type ?? 'info';
      this.toast()?.show({
        content: payload.text,
        title: shellNoticeTitle(type, payload.title),
        cssClass: shellNoticeCssClass(type),
        timeOut: 3200,
      });
    });
  }

  ngAfterViewInit(): void {
    this.scheduleIndicators();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.scheduleIndicators());
      const nav = this.sideNav()?.nativeElement;
      if (nav) this.resizeObserver.observe(nav);
      const top = this.topNav()?.nativeElement;
      if (top) this.resizeObserver.observe(top);
    }
    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.liquidPending.forEach((entry) => clearTimeout(entry.timer));
    });
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if (event.key === '[' && !event.ctrlKey && !event.metaKey && !event.altKey && this.canToggleNav() && !this.isTypingTarget(event.target)) {
      event.preventDefault();
      this.toggleNav();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'b' && this.canToggleNav() && !this.isTypingTarget(event.target)) {
      event.preventDefault();
      this.toggleNav();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && !event.altKey && event.key.toLowerCase() === 'l' && !this.isTypingTarget(event.target)) {
      event.preventDefault();
      this.lockSession();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.paletteOpen.update((open) => !open);
    }
    if (event.key === 'Escape' && this.mobileOpen()) {
      this.mobileOpen.set(false);
    }
    if (event.key === 'Escape' && this.appearance.inspectorOpen()) {
      this.appearance.toggleInspector(false);
    }
    if (event.key === 'Escape' && this.userMenuOpen()) {
      this.userMenuOpen.set(false);
    }
    if (event.key === 'Escape' && this.notifOpen()) {
      this.closeNotifications();
    }
  }

  protected toggleNotifications(): void {
    if (this.notifOpen()) this.closeNotifications();
    else {
      this.notifOpen.set(true);
      // Keyboard users land on the selected tab; Esc or the close button brings them back to the bell.
      setTimeout(() => document.querySelector<HTMLElement>('.notif-pop [role="tab"][aria-selected="true"]')?.focus(), 0);
    }
  }

  /** Closes the panel. Focus goes back to the bell unless the user clicked somewhere else. */
  protected closeNotifications(restoreFocus = true): void {
    this.notifOpen.set(false);
    if (restoreFocus) this.bell()?.nativeElement.querySelector('button')?.focus();
  }

  protected onNoticeAction(event: NotificationActionEvent): void {
    this.center.resolve(event.item.id, event.action.label);
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.userMenuOpen()) return;
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.shell-usercard')) this.userMenuOpen.set(false);
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    const tag = el?.tagName?.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(el?.isContentEditable);
  }

  protected roleLabel(): string {
    const role = this.session.role();
    if (role === 'admin') return t('roleAdmin');
    if (role === 'lead') return t('roleLead');
    if (role === 'member') return t('roleMember');
    return '';
  }

  private setRouteDirection(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    const index = this.flatItems().findIndex((item) => path === item.route || path.startsWith(`${item.route}/`));
    if (this.lastRouteIndex >= 0 && index >= 0 && index !== this.lastRouteIndex) {
      document.documentElement.style.setProperty('--route-dir', index > this.lastRouteIndex ? '1' : '-1');
    }
  }

  private syncRouteShift(): void {
    const path = this.url().split('?')[0];
    // `scrollPositionRestoration` only moves the window; the page scrolls inside `.shell-main`, which persists across routes.
    if (this.lastPath !== null && this.lastPath !== path) {
      const main = document.getElementById('shell-main');
      if (main) main.scrollTop = 0;
    }
    this.lastPath = path;
    const index = this.flatItems().findIndex((item) => path === item.route || path.startsWith(`${item.route}/`));
    if (this.lastRouteIndex >= 0 && index >= 0 && index !== this.lastRouteIndex) {
      const shift = index > this.lastRouteIndex ? 16 : -16;
      document.documentElement.style.setProperty('--route-shift', `${shift}px`);
    }
    if (index >= 0 && index !== this.lastRouteIndex) {
      this.routeTick.update((tick) => tick + 1);
    }
    if (index >= 0) this.lastRouteIndex = index;
  }

  /**
   * Follows the active item frame by frame while the sidebar or layout is moving, so the pill rides along
   * with the nav instead of trailing it. Route changes keep the pill's own glide.
   */
  private trackIndicators(): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    // Collapse runs ~100ms delay + 320ms width, so follow it through to the end.
    this.pillTrackUntil = performance.now() + 560;
    if (this.pillTrackLoop) return;
    this.pillTrackLoop = true;
    // Written from the loop (not read in an effect) so finishing never re-triggers the tracking effect.
    untracked(() => this.pillTracking.set(true));
    const step = () => {
      this.measureNavPill();
      if (performance.now() < this.pillTrackUntil) {
        requestAnimationFrame(step);
        return;
      }
      this.pillTrackLoop = false;
      this.pillTracking.set(false);
      this.measureNavPill();
    };
    requestAnimationFrame(step);
  }

  private scheduleIndicators(liquid = false): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    if (liquid) this.liquidNext = true;
    requestAnimationFrame(() => this.measureNavPill());
  }

  /** Re-measure once the sidebar width or layout finishes moving so the pill lands on the final geometry. */
  protected onNavTransitionEnd(event: TransitionEvent): void {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName === 'width' || event.propertyName === 'padding-left') this.scheduleIndicators();
  }

  private measureNavPill(): void {
    const liquid = this.liquidNext && !this.pillTrackLoop;
    this.liquidNext = false;
    this.measurePill(this.sideNav()?.nativeElement, '.shell-nav__item.is-active', this.navPill, liquid);
    if (this.appearance.layout() === 'top') {
      this.measurePill(this.topNav()?.nativeElement, 'a.is-active', this.topPill, liquid);
    }
  }

  private measurePill(
    nav: HTMLElement | undefined,
    selector: string,
    target: WritableSignal<PillRect>,
    liquid = false,
  ): void {
    const active = nav?.querySelector<HTMLElement>(selector);
    if (nav && !active) {
      // Nothing to point at (e.g. another nested group is open): hide the pill instead of leaving it stale.
      if (target().ready) target.update((pill) => ({ ...pill, ready: false, stretch: false }));
      return;
    }
    if (!nav || !active) return;
    const navRect = nav.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const next = {
      x: Math.round(rect.left - navRect.left + nav.scrollLeft),
      y: Math.round(rect.top - navRect.top + nav.scrollTop),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      ready: true,
    };
    const pending = this.liquidPending.get(target);
    if (pending) {
      // Mid-flight: ignore re-measures that agree with where the pill is heading; a real layout change wins.
      if (this.samePill(pending.final, next)) return;
      clearTimeout(pending.timer);
      this.liquidPending.delete(target);
    }
    const prev = target();
    if (this.samePill(prev, next) && prev.ready && !prev.stretch) return;
    if (liquid && prev.ready && !isMotionReduced() && !this.samePill(prev, next)) {
      this.flowPill(target, prev, next);
      return;
    }
    target.set(next);
  }

  /** Two beats like water: stretch toward the new item, then let the tail catch up. */
  private flowPill(target: WritableSignal<PillRect>, prev: PillRect, next: PillRect): void {
    const vertical = target === this.navPill;
    const start = Math.min(vertical ? prev.y : prev.x, vertical ? next.y : next.x);
    const end = Math.max(
      vertical ? prev.y + prev.height : prev.x + prev.width,
      vertical ? next.y + next.height : next.x + next.width,
    );
    const span = end - start;
    target.set(
      vertical
        ? { ...next, y: start, height: span, stretch: true }
        : { ...next, x: start, width: span, stretch: true },
    );
    const timer = setTimeout(() => {
      this.liquidPending.delete(target);
      target.set({ ...next, stretch: false });
    }, 150);
    this.liquidPending.set(target, { timer, final: next });
  }

  private samePill(a: PillRect, b: PillRect): boolean {
    return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  }

  protected isActive(route: string): boolean {
    const path = this.url().split('?')[0];
    return path === route || path.startsWith(`${route}/`);
  }

  protected focusMain(event: Event): void {
    event.preventDefault();
    document.getElementById('shell-main')?.focus();
  }

  /** Layer-1 icon: open that group in layer 2 (expanding the panel if folded); single-link groups just go there. */
  protected browseGroup(groupId: string): void {
    const group = this.nestedGroups().find((entry) => entry.id === groupId);
    if (!group) return;
    if (group.items.length === 1) {
      const [only] = group.items;
      void this.router.navigate([only.route], { queryParams: only.queryParams });
      return;
    }
    this.browsedOverride.set(groupId);
    if (this.navCollapsed()) this.prefs.setNavCollapsed(false);
  }

  protected toggleNav(): void {
    if (this.viewport.isMobile()) {
      this.mobileOpen.update((open) => !open);
      return;
    }
    if (this.appearance.layout() === 'top') {
      return;
    }
    if (this.appearance.layout() === 'rail') {
      return;
    }
    this.prefs.setNavCollapsed(!this.collapsed());
    if (this.dockMode()) {
      // The control that was clicked goes inert, so hand focus to its counterpart.
      const target = this.collapsed() ? '.shell-dock__expand' : '.shell-nav__toggle';
      setTimeout(() => document.querySelector<HTMLElement>(target)?.focus({ preventScroll: true }), 80);
    }
  }

  protected openAccount(): void {
    this.userMenuOpen.set(false);
    this.mobileOpen.set(false);
    this.accountOpen.set(true);
  }

  protected openFeedback(): void {
    this.userMenuOpen.set(false);
    this.mobileOpen.set(false);
    this.feedbackOpen.set(true);
  }

  protected onFeedbackSaved(): void {
    this.notice.success(t('modalFeedbackSent'));
  }

  protected lockSession(): void {
    const returnUrl = safeReturnUrl(this.router.url);
    this.session.lock();
    void this.router.navigate(['/locked'], { queryParams: { returnUrl } });
  }

  protected logout(): void {
    this.session.signOut();
    void this.router.navigateByUrl('/signed-out');
  }
}
