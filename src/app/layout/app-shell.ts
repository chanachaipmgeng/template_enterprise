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
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { ToastComponent, ToastModule } from '@syncfusion/ej2-angular-notifications';
import { environment } from '../../environments/environment';
import { AppearanceService } from '../core/appearance';
import { localeSignal, t } from '../core/i18n';
import { navForRole } from '../core/navigation';
import { PreferencesService } from '../core/preferences';
import { SessionService } from '../core/session';
import { ShellNotice, shellNoticeCssClass, shellNoticeTitle } from '../core/shell-notice';
import { ThemeService } from '../core/theme.service';
import { ViewportService } from '../core/viewport.service';
import { SfAppBarComponent } from '../shared/sf/sf-app-bar/sf-app-bar';
import { SfButtonComponent } from '../shared/sf/sf-button/sf-button';
import { AppearancePanelComponent } from '../shared/ui/appearance-panel/appearance-panel';
import { CommandPaletteComponent } from '../shared/ui/command-palette/command-palette';
import { ConfirmHostComponent } from '../shared/ui/confirm-dialog/confirm-host';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, ToastModule, SfAppBarComponent, SfButtonComponent, CommandPaletteComponent, ConfirmHostComponent, AppearancePanelComponent],
  template: `
    <a class="skip-link" href="#shell-main" (click)="focusMain($event)">{{ skipLabel }}</a>
    <div
      class="shell"
      [class.is-collapsed]="navCollapsed()"
      [class.is-mobile]="viewport.isMobile()"
      [attr.data-layout]="appearance.layout()"
    >
      @if (viewport.isMobile() && mobileOpen()) {
        <button type="button" class="shell-backdrop" [attr.aria-label]="closeMenuLabel" (click)="mobileOpen.set(false)"></button>
      }
      <aside class="shell-nav" [class.is-open]="!viewport.isMobile() || mobileOpen()">
        <div class="shell-brand">
          <span class="shell-brand__mark">{{ productMark }}</span>
          @if (!navCollapsed() || viewport.isMobile()) {
            <strong>{{ productName }}</strong>
          }
        </div>
        <nav #sideNav class="shell-nav__list" [attr.aria-label]="navMainLabel">
          <span
            class="shell-nav__indicator"
            aria-hidden="true"
            [class.is-ready]="navPill().ready"
            [style.transform]="'translate3d(' + navPill().x + 'px, ' + navPill().y + 'px, 0)'"
            [style.width.px]="navPill().width"
            [style.height.px]="navPill().height"
          ></span>
          @for (section of sections(); track section.id) {
            @if (!navCollapsed() || viewport.isMobile()) {
              <p class="shell-nav__label">{{ section.label }}</p>
            }
            @for (item of section.items; track item.id) {
              <a
                class="shell-nav__item"
                [routerLink]="item.route"
                [class.is-active]="isActive(item.route)"
                [attr.aria-current]="isActive(item.route) ? 'page' : null"
                [title]="item.text"
                (click)="mobileOpen.set(false)"
              >
                <span [class]="item.iconCss" aria-hidden="true"></span>
                @if (!navCollapsed() || viewport.isMobile()) {
                  <span>{{ item.text }}</span>
                }
              </a>
            }
          }
        </nav>
        <div class="shell-nav__foot">
          @if (!navCollapsed() || viewport.isMobile()) {
            <span>{{ session.user()?.name }}</span>
            <span class="fine">{{ roleLabel() }}</span>
          }
          <app-sf-button [content]="signOutLabel" variant="outline" size="small" cssClass="shell-logout" [stateMotion]="true" (clicked)="logout()" />
        </div>
      </aside>

      <div class="shell-body">
        <header class="shell-chrome">
          <app-sf-app-bar class="shell-appbar-host" cssClass="shell-appbar" colorMode="Inherit" motion="none">
            <app-sf-button
              leading
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              iconCss="e-icons e-menu"
              [ariaLabel]="viewport.isMobile() ? openMenuLabel : collapseMenuLabel"
              [title]="viewport.isMobile() ? openMenuLabel : collapseMenuLabel"
              [stateMotion]="true"
              (clicked)="toggleNav()"
            />
            <p class="shell-page">{{ pageTitle() }}</p>
            <button type="button" class="shell-search" [attr.aria-label]="commandLabel" (click)="paletteOpen.set(true)">
              <span class="e-icons e-search" aria-hidden="true"></span>
              <span>{{ commandLabel }}</span>
              <kbd>{{ commandHint }}</kbd>
            </button>
            <div class="shell-user" [attr.title]="session.user()?.name">
              <span class="shell-user__mark" aria-hidden="true">{{ userMark() }}</span>
              <span class="shell-user__name">{{ session.user()?.name }}</span>
            </div>
            <app-sf-button
              trailing
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              iconCss="e-icons e-highlight"
              [ariaLabel]="cycleTemplateLabel + ': ' + theme.template()"
              [title]="cycleTemplateLabel"
              [stateMotion]="true"
              (clicked)="theme.cycleTemplate()"
            />
            <app-sf-button
              trailing
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              iconCss="e-icons e-settings"
              [ariaLabel]="appearanceOpenLabel"
              [title]="appearanceOpenLabel"
              [stateMotion]="true"
              (clicked)="appearanceOpen.update((open) => !open)"
            />
            <app-sf-button
              trailing
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              [iconCss]="theme.isDark() ? 'e-icons e-brightness' : 'e-icons e-circle-info'"
              [ariaLabel]="toggleThemeLabel"
              [title]="toggleThemeLabel"
              [stateMotion]="true"
              (clicked)="theme.toggleTheme()"
            />
          </app-sf-app-bar>
          <nav class="shell-topnav" [attr.aria-label]="navMainLabel">
            @for (item of flatItems(); track item.id) {
              <a
                [routerLink]="item.route"
                [class.is-active]="isActive(item.route)"
                [attr.aria-current]="isActive(item.route) ? 'page' : null"
              >
                <span [class]="item.iconCss" aria-hidden="true"></span>
                <span>{{ item.text }}</span>
              </a>
            }
          </nav>
        </header>
        <main
          id="shell-main"
          class="shell-main"
          tabindex="-1"
          [class.route-swap]="!supportsViewTransition && routeTick() % 2 === 0"
          [class.route-swap-alt]="!supportsViewTransition && routeTick() % 2 === 1"
        >
          <router-outlet />
        </main>
        <footer class="shell-footer">
          <span class="shell-footer__brand">{{ productName }}</span>
          <span class="shell-footer__meta">{{ footerMeta() }}</span>
        </footer>
      </div>
    </div>
    <app-command-palette [open]="paletteOpen()" (closed)="paletteOpen.set(false)" />
    @if (appearanceOpen()) {
      <button type="button" class="appearance-backdrop" [attr.aria-label]="closeLabel" (click)="appearanceOpen.set(false)"></button>
      <div class="appearance-dock" role="dialog" aria-modal="true" [attr.aria-label]="appearanceOpenLabel">
        <app-appearance-panel group="shell" />
      </div>
    }
    <app-confirm-host />
    <ejs-toast #toast position="toastPosition" [showCloseButton]="true" />
  `,
  styles: `
    :host {
      display: block;
      height: 100dvh;
      height: 100vh;
      overflow: hidden;
    }
    .skip-link {
      position: absolute;
      left: 12px;
      top: -48px;
      z-index: 2000;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--ink);
    }
    .skip-link:focus {
      top: 12px;
    }
    .shell {
      display: flex;
      height: 100%;
      max-height: 100%;
      overflow: hidden;
      position: relative;
      z-index: var(--z-base);
    }
    .shell-nav {
      width: var(--shell-nav-width);
      flex: 0 0 var(--shell-nav-width);
      height: 100%;
      max-height: 100%;
      position: relative;
      display: flex;
      flex-direction: column;
      padding: var(--space-4) var(--space-3);
      color: var(--nav-ink);
      background: linear-gradient(180deg, var(--nav-grad-from) 0%, var(--nav-grad-to) 100%);
      border-right: 1px solid color-mix(in srgb, var(--nav-ink) 8%, transparent);
      transition:
        width var(--dur-base) var(--ease-crisp),
        flex-basis var(--dur-base) var(--ease-crisp),
        transform 280ms var(--ease-nordic),
        background var(--dur-slow) var(--ease-crisp);
    }
    .shell.is-collapsed .shell-nav {
      width: var(--shell-nav-collapsed);
      flex-basis: var(--shell-nav-collapsed);
    }
    .shell-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 18px;
      padding: 0 6px;
      flex: none;
    }
    .shell-brand__mark {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      display: grid;
      place-items: center;
      background: var(--nav-brand-mark-bg);
      color: var(--nav-brand-mark-ink);
      font-weight: 700;
      font-size: var(--text-xs);
      box-shadow: 0 6px 16px -8px color-mix(in srgb, #000 55%, transparent);
    }
    .shell-nav__label {
      margin: 8px 8px 6px;
      font-size: var(--text-xs);
      letter-spacing: var(--tracking-label);
      opacity: 0.75;
    }
    .shell-nav__list {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
    }
    .shell-nav__indicator {
      position: absolute;
      left: 0;
      top: 0;
      border-radius: var(--radius-nested);
      background: var(--nav-pill);
      pointer-events: none;
      opacity: 0;
      z-index: 0;
    }
    .shell-nav__indicator.is-ready {
      opacity: 1;
      transition:
        transform 320ms var(--ease-nordic),
        width 320ms var(--ease-nordic),
        height 220ms var(--ease-nordic),
        opacity 160ms ease;
    }
    .shell-nav__item {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--nav-ink-muted);
      text-decoration: none;
      padding: 9px 10px;
      border-radius: var(--radius-nested);
      margin-bottom: 4px;
      transition: color 220ms var(--ease-nordic), background-color 220ms var(--ease-nordic);
    }
    .shell-nav__item:hover {
      color: var(--nav-ink);
      background: color-mix(in srgb, var(--nav-ink) 8%, transparent);
    }
    .shell-nav__item:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--nav-ink) 72%, transparent);
      outline-offset: 2px;
    }
    .shell-nav__item.is-active {
      color: var(--nav-ink);
      background: transparent;
    }
    .shell.is-collapsed .shell-nav__item { justify-content: center; }
    .shell-nav__foot {
      flex: none;
      margin-top: var(--space-3);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-1) 0;
      border-top: 1px solid color-mix(in srgb, var(--nav-ink) 12%, transparent);
    }
    .shell-nav__foot .fine { opacity: 0.75; font-size: var(--text-xs); }
    .shell-body {
      flex: 1;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: transparent;
    }
    .shell-chrome {
      flex: none;
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      backdrop-filter: var(--header-blur, var(--blur-glass));
      background: var(--header-bg, color-mix(in srgb, var(--paper) 82%, transparent));
      border-bottom: 1px solid var(--header-border, var(--line));
      color: var(--header-ink, var(--ink));
    }
    .shell-appbar-host { display: block; }
    .shell-search {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-width: min(360px, 46vw);
      min-height: 36px;
      padding: 0 12px;
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--surface) 80%, transparent);
      color: var(--header-muted, var(--muted));
      font: inherit;
      cursor: pointer;
      transition:
        border-color var(--dur-fast) var(--ease-nordic),
        background-color var(--dur-fast) var(--ease-nordic),
        box-shadow var(--dur-fast) var(--ease-nordic);
    }
    .shell-search:hover,
    .shell-search:focus-visible {
      border-color: color-mix(in srgb, var(--primary) 42%, var(--line));
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent);
    }
    .shell-search:focus-visible {
      outline: none;
    }
    .shell-search kbd {
      margin-left: auto;
      font-size: 11px;
      color: var(--header-muted, var(--muted));
    }
    .shell-page {
      margin: 0 12px 0 4px;
      min-width: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--header-ink, var(--ink));
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .shell-user {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-left: 8px;
      min-width: 0;
    }
    .shell-user__mark {
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary) 18%, transparent);
      color: var(--header-ink, var(--ink));
      font-size: 12px;
      font-weight: 700;
    }
    .shell-user__name {
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      color: var(--header-muted, var(--muted));
    }
    .shell-nav__foot ::ng-deep .shell-logout.e-btn {
      color: var(--nav-ink);
      border-color: color-mix(in srgb, var(--nav-ink) 55%, transparent);
      background: transparent;
    }
    .shell-nav__foot ::ng-deep .shell-logout.e-btn:hover {
      color: var(--nav-ink);
      background: color-mix(in srgb, var(--nav-ink) 12%, transparent);
    }
    .shell-main {
      flex: 1 1 auto;
      min-height: 0;
      min-width: 0;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: var(--shell-main-pad);
      width: min(100%, var(--content-max) + var(--shell-main-pad) * 2);
      margin-inline: auto;
      scrollbar-gutter: stable;
    }
    .shell-main:focus { outline: none; }
    .shell-footer {
      flex: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      min-height: var(--shell-footer-height);
      padding: 8px var(--shell-main-pad);
      border-top: 1px solid var(--line);
      background: var(--footer-bg, color-mix(in srgb, var(--surface) 72%, transparent));
      backdrop-filter: var(--blur-soft);
      color: var(--muted);
      font-size: var(--text-xs, 12px);
    }
    .shell-footer__brand {
      color: var(--ink);
      font-weight: 600;
    }
    .shell-footer__meta {
      opacity: 0.85;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .shell-backdrop {
      position: fixed;
      inset: 0;
      border: 0;
      background: color-mix(in srgb, #000 45%, transparent);
      z-index: calc(var(--z-nav) - 10);
    }
    @media (max-width: 900px) {
      .shell-main { width: 100%; }
      .shell-search { min-width: 0; }
      .shell-search kbd { display: none; }
      .shell-page, .shell-user__name { display: none; }
    }
    @media (max-width: 640px) {
      .shell-nav {
        position: fixed;
        inset-block: 0;
        left: 0;
        z-index: var(--z-nav);
        transform: translateX(-110%);
        width: min(var(--shell-nav-width), 86vw);
        flex-basis: auto;
        height: 100dvh;
        max-height: 100dvh;
        box-shadow: var(--shadow-floating);
      }
      .shell-nav.is-open { transform: none; }
      .shell.is-collapsed .shell-nav {
        width: min(var(--shell-nav-width), 86vw);
      }
      .shell-main { padding: var(--shell-main-pad-mobile); }
      .shell-footer { padding-inline: var(--shell-main-pad-mobile); }
      .shell-footer__meta { display: none; }
      .shell-search span:not(.e-icons) { display: none; }
      .shell-search { min-width: 36px; justify-content: center; padding: 0 10px; }
    }
  `,
})
export class AppShell implements AfterViewInit {
  protected readonly theme = inject(ThemeService);
  protected readonly appearance = inject(AppearanceService);
  protected readonly session = inject(SessionService);
  protected readonly viewport = inject(ViewportService);
  private readonly prefs = inject(PreferencesService);
  private readonly router = inject(Router);
  private readonly notice = inject(ShellNotice);
  private readonly toast = viewChild<ToastComponent>('toast');
  private readonly sideNav = viewChild<ElementRef<HTMLElement>>('sideNav');
  private readonly destroyRef = inject(DestroyRef);

  protected readonly collapsed = signal(false);
  protected readonly navCollapsed = computed(
    () => !this.viewport.isMobile() && (this.collapsed() || this.appearance.layout() === 'rail'),
  );
  protected readonly navPill = signal({ x: 0, y: 0, width: 0, height: 0, ready: false });
  protected readonly routeTick = signal(0);
  protected readonly paletteOpen = signal(false);
  protected readonly appearanceOpen = signal(false);
  protected readonly supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';
  private lastRouteIndex = -1;
  private resizeObserver?: ResizeObserver;
  protected readonly mobileOpen = signal(false);
  protected readonly toastPosition = { X: 'Right', Y: 'Bottom' };
  protected readonly sections = computed(() => navForRole(this.session.role()));
  protected readonly flatItems = computed(() => this.sections().flatMap((section) => section.items));
  protected readonly productName = environment.productName;
  protected readonly productMark = environment.productMark;
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      skipToContent: t('skipToContent'),
      signOut: t('signOut'),
      openMenu: t('openMenu'),
      collapseMenu: t('collapseMenu'),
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
  protected get openMenuLabel(): string { return this.copy().openMenu; }
  protected get collapseMenuLabel(): string { return this.copy().collapseMenu; }
  protected get closeMenuLabel(): string { return this.copy().closeMenu; }
  protected get toggleThemeLabel(): string { return this.copy().toggleTheme; }
  protected get cycleTemplateLabel(): string { return this.copy().cycleTemplate; }
  protected get commandLabel(): string { return this.copy().commandPalette; }
  protected get commandHint(): string { return this.copy().commandHint; }
  protected get appearanceOpenLabel(): string { return this.copy().appearanceOpen; }
  protected get closeLabel(): string { return this.copy().close; }
  protected get navMainLabel(): string { return this.copy().navMain; }
  protected readonly pageTitle = computed(() => {
    localeSignal();
    const path = this.url().split('?')[0];
    const item = this.flatItems().find((entry) => path === entry.route || path.startsWith(`${entry.route}/`));
    if (item) return item.text;
    if (path === '/forbidden') return t('forbiddenTitle');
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

  protected readonly footerMeta = computed(() => {
    localeSignal();
    const path = this.url().split('?')[0];
    return path.startsWith('/catalog') ? t('catalogFooter') : t('footerMeta');
  });

  constructor() {
    this.prefs.density();
    effect(() => {
      this.url();
      this.collapsed();
      this.appearance.layout();
      this.viewport.isMobile();
      this.mobileOpen();
      this.syncRouteShift();
      this.scheduleIndicators();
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
    }
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.paletteOpen.update((open) => !open);
    }
    if (event.key === 'Escape' && this.mobileOpen()) {
      this.mobileOpen.set(false);
    }
    if (event.key === 'Escape' && this.appearanceOpen()) {
      this.appearanceOpen.set(false);
    }
  }

  protected roleLabel(): string {
    localeSignal();
    const role = this.session.role();
    if (role === 'admin') return t('roleAdmin');
    if (role === 'lead') return t('roleLead');
    if (role === 'member') return t('roleMember');
    return '';
  }

  private syncRouteShift(): void {
    const path = this.url().split('?')[0];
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

  private scheduleIndicators(): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    requestAnimationFrame(() => this.measureNavPill());
  }

  private measureNavPill(): void {
    const nav = this.sideNav()?.nativeElement;
    const active = nav?.querySelector<HTMLElement>('.shell-nav__item.is-active');
    if (!nav || !active) return;
    const navRect = nav.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    this.navPill.set({
      x: Math.round(rect.left - navRect.left),
      y: Math.round(rect.top - navRect.top + nav.scrollTop),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      ready: true,
    });
  }

  protected isActive(route: string): boolean {
    const path = this.url().split('?')[0];
    return path === route || path.startsWith(`${route}/`);
  }

  protected focusMain(event: Event): void {
    event.preventDefault();
    document.getElementById('shell-main')?.focus();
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
    this.collapsed.update((value) => !value);
  }

  protected logout(): void {
    this.session.signOut();
    void this.router.navigateByUrl('/login');
  }
}
