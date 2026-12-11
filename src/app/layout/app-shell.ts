import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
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
import { SfAppBarComponent } from '../shared/sf/sf-app-bar/sf-app-bar';
import { SfButtonComponent } from '../shared/sf/sf-button/sf-button';
import { navForRole } from '../core/navigation';
import { SessionService } from '../core/session';
import { ShellNotice, shellNoticeCssClass, shellNoticeTitle } from '../core/shell-notice';
import { ThemeService } from '../core/theme.service';
import { ViewportService } from '../core/viewport.service';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, ToastModule, SfAppBarComponent, SfButtonComponent],
  template: `
    <div class="shell" [class.is-collapsed]="collapsed()" [class.is-mobile]="viewport.isMobile()">
      @if (viewport.isMobile() && mobileOpen()) {
        <button type="button" class="shell-backdrop" aria-label="ปิดเมนู" (click)="mobileOpen.set(false)"></button>
      }
      <aside class="shell-nav" [class.is-open]="!viewport.isMobile() || mobileOpen()">
        <div class="shell-brand">
          <span class="shell-brand__mark">ES</span>
          @if (!collapsed() || viewport.isMobile()) {
            <strong>Enterprise</strong>
          }
        </div>
        <nav #sideNav class="shell-nav__list">
          <span
            class="shell-nav__indicator"
            aria-hidden="true"
            [class.is-ready]="navPill().ready"
            [style.transform]="'translate3d(' + navPill().x + 'px, ' + navPill().y + 'px, 0)'"
            [style.width.px]="navPill().width"
            [style.height.px]="navPill().height"
          ></span>
          @for (section of sections(); track section.id) {
            @if (!collapsed() || viewport.isMobile()) {
              <p class="shell-nav__label">{{ section.label }}</p>
            }
            @for (item of section.items; track item.id) {
              <a
                class="shell-nav__item"
                [routerLink]="item.route"
                [class.is-active]="isActive(item.route)"
                [title]="item.text"
                (click)="mobileOpen.set(false)"
              >
                <span [class]="item.iconCss" aria-hidden="true"></span>
                @if (!collapsed() || viewport.isMobile()) {
                  <span>{{ item.text }}</span>
                }
              </a>
            }
          }
        </nav>
        <div class="shell-nav__foot">
          @if (!collapsed() || viewport.isMobile()) {
            <span>{{ session.user()?.name }}</span>
          }
          <app-sf-button content="ออกจากระบบ" variant="outline" size="small" cssClass="shell-logout" [stateMotion]="true" (clicked)="logout()" />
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
              [attr.aria-label]="viewport.isMobile() ? 'เปิดเมนู' : 'พับเมนู'"
              [attr.title]="viewport.isMobile() ? 'เปิดเมนู' : 'พับเมนู'"
              [stateMotion]="true"
              (clicked)="toggleNav()"
            />
            <app-sf-button
              trailing
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              iconCss="e-icons e-highlight"
              [attr.aria-label]="'ชุดสี: ' + theme.template()"
              [attr.title]="'ชุดสี: ' + theme.template() + ' (คลิกเพื่อสลับ)'"
              [stateMotion]="true"
              (clicked)="theme.cycleTemplate()"
            />
            <app-sf-button
              trailing
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              [iconCss]="theme.isDark() ? 'e-icons e-brightness' : 'e-icons e-circle-info'"
              aria-label="สลับโหมดสว่าง/มืด"
              title="สลับโหมดสว่าง/มืด"
              [stateMotion]="true"
              (clicked)="theme.toggleTheme()"
            />
          </app-sf-app-bar>
          <nav #tabNav class="shell-contextual-tabs" aria-label="หน้าในส่วนนี้">
            <span
              class="shell-tab-indicator"
              aria-hidden="true"
              [class.is-ready]="tabPill().ready"
              [style.transform]="'translate3d(' + tabPill().x + 'px, ' + tabPill().y + 'px, 0)'"
              [style.width.px]="tabPill().width"
            ></span>
            @for (item of flatItems(); track item.id) {
              <a [routerLink]="item.route" [class.is-active]="isActive(item.route)">{{ item.text }}</a>
            }
          </nav>
        </header>
        <main
          class="shell-main"
          [class.route-swap]="!supportsViewTransition && routeTick() % 2 === 0"
          [class.route-swap-alt]="!supportsViewTransition && routeTick() % 2 === 1"
        >
          <router-outlet />
        </main>
        <footer class="shell-footer">
          <span class="shell-footer__brand">Enterprise Shell</span>
          <span class="shell-footer__meta">พื้นที่ทำงาน · แคตตาล็อก Syncfusion</span>
        </footer>
      </div>
    </div>
    <ejs-toast #toast position="toastPosition" [showCloseButton]="true" />
  `,
  styles: `
    :host {
      display: block;
      height: 100dvh;
      height: 100vh;
      overflow: hidden;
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
      border-radius: var(--radius-xs);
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
      backdrop-filter: var(--blur-glass);
      background: color-mix(in srgb, var(--paper) 82%, transparent);
      border-bottom: 1px solid var(--line);
    }
    .shell-appbar-host {
      display: block;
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
    .shell-contextual-tabs {
      position: relative;
      display: flex;
      gap: 4px;
      padding: var(--space-2) var(--shell-main-pad) 0;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .shell-contextual-tabs::-webkit-scrollbar { display: none; }
    .shell-tab-indicator {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 2px;
      border-radius: var(--radius-pill);
      background: var(--primary-bright);
      pointer-events: none;
      opacity: 0;
    }
    .shell-tab-indicator.is-ready {
      opacity: 1;
      transition:
        transform 320ms var(--ease-nordic),
        width 320ms var(--ease-nordic),
        opacity 160ms ease,
        background-color var(--dur-base) var(--ease-crisp);
    }
    .shell-contextual-tabs a {
      color: var(--muted);
      text-decoration: none;
      padding: 8px 10px;
      border-bottom: 2px solid transparent;
      white-space: nowrap;
      min-height: 40px;
      display: inline-flex;
      align-items: center;
      transition: color 220ms var(--ease-nordic);
    }
    .shell-contextual-tabs a.is-active {
      color: var(--ink);
      font-weight: 700;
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
    .shell-footer {
      flex: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      min-height: var(--shell-footer-height);
      padding: 8px var(--shell-main-pad);
      border-top: 1px solid var(--line);
      background: color-mix(in srgb, var(--surface) 72%, transparent);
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
      .shell-main {
        width: 100%;
      }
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
      .shell-main {
        padding: var(--shell-main-pad-mobile);
      }
      .shell-contextual-tabs,
      .shell-footer {
        padding-inline: var(--shell-main-pad-mobile);
      }
      .shell-footer__meta { display: none; }
    }
  `,
})
export class AppShell implements AfterViewInit {
  protected readonly theme = inject(ThemeService);
  protected readonly session = inject(SessionService);
  protected readonly viewport = inject(ViewportService);
  private readonly router = inject(Router);
  private readonly notice = inject(ShellNotice);
  private readonly toast = viewChild<ToastComponent>('toast');
  private readonly tabNav = viewChild<ElementRef<HTMLElement>>('tabNav');
  private readonly sideNav = viewChild<ElementRef<HTMLElement>>('sideNav');
  private readonly destroyRef = inject(DestroyRef);

  protected readonly collapsed = signal(false);
  protected readonly tabPill = signal({ x: 0, y: 0, width: 0, ready: false });
  protected readonly navPill = signal({ x: 0, y: 0, width: 0, height: 0, ready: false });
  protected readonly routeTick = signal(0);
  protected readonly supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';
  private lastRouteIndex = -1;
  private resizeObserver?: ResizeObserver;
  protected readonly mobileOpen = signal(false);
  protected readonly toastPosition = { X: 'Right', Y: 'Bottom' };
  protected readonly sections = computed(() => navForRole(this.session.role()));
  protected readonly flatItems = computed(() => this.sections().flatMap((section) => section.items));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  constructor() {
    effect(() => {
      this.url();
      this.collapsed();
      this.viewport.isMobile();
      this.mobileOpen();
      this.syncRouteShift();
      this.scheduleIndicators();
    });
    this.theme.applyTheme(this.theme.theme());
    this.notice.bind((payload) => {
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
      const tabs = this.tabNav()?.nativeElement;
      const nav = this.sideNav()?.nativeElement;
      if (tabs) this.resizeObserver.observe(tabs);
      if (nav) this.resizeObserver.observe(nav);
    }
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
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
    requestAnimationFrame(() => {
      this.measureTabPill();
      this.measureNavPill();
    });
  }

  private measureTabPill(): void {
    const nav = this.tabNav()?.nativeElement;
    const active = nav?.querySelector<HTMLElement>('a.is-active');
    if (!nav || !active) return;
    const navRect = nav.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    this.tabPill.set({
      x: Math.round(rect.left - navRect.left + nav.scrollLeft),
      y: 0,
      width: Math.round(rect.width),
      ready: true,
    });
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

  protected toggleNav(): void {
    if (this.viewport.isMobile()) {
      this.mobileOpen.update((open) => !open);
      return;
    }
    this.collapsed.update((value) => !value);
  }

  protected logout(): void {
    this.session.signOut();
    void this.router.navigateByUrl('/login');
  }
}
