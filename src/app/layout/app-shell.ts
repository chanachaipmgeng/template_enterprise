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
            [iconCss]="theme.isDark() ? 'e-icons e-brightness' : 'e-icons e-circle-info'"
            aria-label="สลับธีม"
            title="สลับธีม"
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
        <main
          class="shell-main"
          [class.route-swap]="!supportsViewTransition && routeTick() % 2 === 0"
          [class.route-swap-alt]="!supportsViewTransition && routeTick() % 2 === 1"
        >
          <router-outlet />
        </main>
      </div>
    </div>
    <ejs-toast #toast position="toastPosition" [showCloseButton]="true" />
  `,
  styles: `
    .shell { display: flex; min-height: 100vh; position: relative; z-index: 1; }
    .shell-nav {
      width: 244px;
      flex: 0 0 244px;
      min-height: 100vh;
      position: sticky;
      top: 0;
      display: flex;
      flex-direction: column;
      padding: 16px 12px;
      color: #fff;
      background: linear-gradient(180deg, #2746b3 0%, #3b60dc 100%);
      transition:
        width var(--dur-base) var(--ease-crisp),
        flex-basis var(--dur-base) var(--ease-crisp),
        transform 280ms var(--ease-nordic);
    }
    :host-context(.e-dark-mode) .shell-nav,
    :host-context(html.e-dark-mode) .shell-nav {
      background: linear-gradient(180deg, #12182c 0%, #0c1222 100%);
      border-right: 1px solid var(--border-glass);
    }
    .shell.is-collapsed .shell-nav { width: 64px; flex-basis: 64px; }
    .shell-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; padding: 0 6px; }
    .shell-brand__mark {
      width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center;
      background: #fff; color: #2746b3; font-weight: 700; font-size: 12px;
    }
    .shell-nav__label { margin: 8px 8px 6px; font-size: 11px; letter-spacing: 0.04em; opacity: 0.75; }
    .shell-nav__list { position: relative; }
    .shell-nav__indicator {
      position: absolute;
      left: 0;
      top: 0;
      border-radius: 12px;
      background: rgba(255,255,255,0.16);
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
      display: flex; align-items: center; gap: 10px; color: rgba(255,255,255,0.82); text-decoration: none;
      padding: 9px 10px; border-radius: 12px; margin-bottom: 4px;
      transition: color 220ms var(--ease-nordic), background-color 220ms var(--ease-nordic);
    }
    .shell-nav__item:hover { color: #fff; background: rgba(255,255,255,0.08); }
    .shell-nav__item.is-active { color: #fff; background: transparent; }
    .shell.is-collapsed .shell-nav__item { justify-content: center; }
    .shell-nav__foot { margin-top: auto; display: flex; flex-direction: column; gap: 8px; padding: 8px 4px; }
    .shell-body { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .shell-appbar-host { position: sticky; top: 0; z-index: 100; }
    .shell-nav__foot ::ng-deep .shell-logout.e-btn {
      color: #fff;
      border-color: rgba(255, 255, 255, 0.55);
      background: transparent;
    }
    .shell-nav__foot ::ng-deep .shell-logout.e-btn:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.12);
    }
    .shell-contextual-tabs {
      position: relative;
      display: flex; gap: 4px; padding: 8px 16px 0; overflow-x: auto;
    }
    .shell-tab-indicator {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 2px;
      border-radius: 999px;
      background: var(--primary-bright);
      pointer-events: none;
      opacity: 0;
    }
    .shell-tab-indicator.is-ready {
      opacity: 1;
      transition:
        transform 320ms var(--ease-nordic),
        width 320ms var(--ease-nordic),
        opacity 160ms ease;
    }
    .shell-contextual-tabs a {
      color: var(--muted); text-decoration: none; padding: 8px 10px; border-bottom: 2px solid transparent;
      white-space: nowrap; min-height: 40px; display: inline-flex; align-items: center;
      transition: color 220ms var(--ease-nordic);
    }
    .shell-contextual-tabs a.is-active { color: var(--ink); font-weight: 700; }
    .shell-main { padding: 16px; min-width: 0; }
    .shell-backdrop { position: fixed; inset: 0; border: 0; background: rgba(0,0,0,0.45); z-index: 1190; }
    @media (max-width: 640px) {
      .shell-nav {
        position: fixed; z-index: 1200; transform: translateX(-110%);
        width: min(244px, 86vw); flex-basis: auto;
      }
      .shell-nav.is-open { transform: none; }
      .shell.is-collapsed .shell-nav { width: min(244px, 86vw); }
      .shell-main { padding: 12px 12px 72px; }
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
