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
import { localeSignal, t } from '../core/i18n';
import { COMING_SOON_ROUTE, navForRole } from '../core/navigation';
import { activeNavIds, navGroupsForRole } from './nav-groups';
import { NestedRail, type NestedRailLabels } from './nested-nav/nested-rail';
import { PreferencesService } from '../core/preferences';
import { safeReturnUrl } from '../core/return-url';
import { SessionService } from '../core/session';
import { ShellNotice, shellNoticeCssClass, shellNoticeTitle } from '../core/shell-notice';
import { ThemeService } from '../core/theme.service';
import { ViewportService } from '../core/viewport.service';
import { SfAppBarComponent } from '../shared/sf/sf-app-bar/sf-app-bar';
import { prefersReducedMotion } from '../shared/motion/count-up';
import { SfButtonComponent } from '../shared/sf/sf-button/sf-button';
import { AppearancePanelComponent } from '../shared/ui/appearance-panel/appearance-panel';
import { CommandPaletteComponent } from '../shared/ui/command-palette/command-palette';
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
  template: `
    <a class="skip-link" href="#shell-main" (click)="focusMain($event)">{{ skipLabel }}</a>
    <div
      class="shell"
      [class.is-collapsed]="navCollapsed()"
      [class.is-folded]="navFolded()"
      [class.is-booting]="booting()"
      [class.is-mobile]="viewport.isMobile()"
      [class.is-inspecting]="appearance.inspectorOpen()"
      [attr.data-layout]="appearance.layout()"
    >
      @if (viewport.isMobile()) {
        <button
          type="button"
          class="shell-backdrop"
          [class.is-visible]="mobileOpen()"
          [attr.aria-label]="closeMenuLabel"
          [attr.aria-hidden]="mobileOpen() ? null : 'true'"
          [attr.tabindex]="mobileOpen() ? 0 : -1"
          (click)="mobileOpen.set(false)"
        ></button>
      }
      <aside
        class="shell-nav"
        [class.is-open]="!viewport.isMobile() || mobileOpen()"
        [attr.aria-hidden]="(viewport.isMobile() && !mobileOpen()) || navFolded() ? 'true' : null"
        [attr.inert]="navFolded() ? '' : null"
        (transitionend)="onNavTransitionEnd($event)"
      >
        @if (nestedMode()) {
          <app-nested-rail
            [groups]="nestedGroups()"
            [activeGroupId]="activeNav().groupId"
            [browsedGroupId]="browsedGroupId()"
            [collapsed]="navCollapsed()"
            [labels]="railLabels()"
            (browse)="browseGroup($event)"
            (lockRequested)="lockSession()"
            (signOutRequested)="logout()"
            (toggleRequested)="toggleNav()"
          >
            <span class="shell-brand__mark">{{ productMark }}</span>
          </app-nested-rail>
        }
        <div
          class="shell-nav__panel"
          id="nest-panel"
          [attr.inert]="nestedMode() && navCollapsed() ? '' : null"
        >
        <div class="shell-brand" [class.has-toggle]="showNavToggle()">
          <span class="shell-brand__mark">{{ productMark }}</span>
          <strong class="shell-brand__text">{{ productName }}</strong>
          @if (showNavToggle()) {
            <button
              type="button"
              class="shell-nav__toggle"
              [attr.aria-label]="navCollapsed() ? expandMenuLabel : collapseMenuLabel"
              [attr.aria-expanded]="!navCollapsed()"
              [title]="(navCollapsed() ? expandMenuLabel : collapseMenuLabel) + ' ( [ / Ctrl+B )'"
              (click)="toggleNav()"
            >
              <span class="e-icons e-chevron-left" aria-hidden="true"></span>
            </button>
          }
        </div>
        <nav #sideNav class="shell-nav__list" [attr.aria-label]="navMainLabel">
          <span
            class="shell-nav__indicator"
            aria-hidden="true"
            [class.is-ready]="navPill().ready"
            [class.is-tracking]="pillTracking()"
            [class.is-stretch]="navPill().stretch"
            [style.transform]="'translate3d(0, ' + navPill().y + 'px, 0)'"
            [style.height.px]="navPill().height"
          ></span>
          @if (nestedMode()) {
            @for (group of browsedList(); track group.id) {
              <p class="shell-nav__label nest-swap">{{ group.text }}</p>
              @for (item of group.items; track item.id; let i = $index) {
                <a
                  class="shell-nav__item nest-swap"
                  [style.--i]="i"
                  [routerLink]="item.route"
                  [queryParams]="item.queryParams"
                  [class.is-active]="activeNav().itemId === item.id"
                  [attr.aria-current]="activeNav().itemId === item.id ? 'page' : null"
                  [title]="item.text"
                >
                  @if (item.iconCss) {
                    <span [class]="item.iconCss" aria-hidden="true"></span>
                  } @else {
                    <span class="nest-dot" aria-hidden="true"></span>
                  }
                  <span class="shell-nav__text">{{ item.text }}</span>
                </a>
              }
            }
          } @else {
            @for (section of sections(); track section.id) {
              <p class="shell-nav__label">{{ section.label }}</p>
              @for (item of section.items; track item.id) {
                <a
                  class="shell-nav__item"
                  [style.--i]="navOrder().get(item.id) ?? 0"
                  [routerLink]="item.route"
                  [queryParams]="item.queryParams"
                  [class.is-active]="isActive(item.route)"
                  [attr.aria-current]="isActive(item.route) ? 'page' : null"
                  [title]="item.text"
                  (click)="mobileOpen.set(false)"
                >
                  <span [class]="item.iconCss" aria-hidden="true"></span>
                  <span class="shell-nav__text">{{ item.text }}</span>
                </a>
              }
            }
          }
        </nav>
        <div class="shell-nav__foot" [class.is-floating]="floatingMode()">
          @if (floatingMode()) {
            <button type="button" class="shell-foot-row" [attr.aria-expanded]="appearance.inspectorOpen()" (click)="appearance.toggleInspector()">
              <span class="e-icons e-settings" aria-hidden="true"></span>
              <span class="shell-foot-row__text">{{ appearanceOpenLabel }}</span>
            </button>
            <button type="button" class="shell-foot-row" role="switch" [attr.aria-checked]="theme.isDark()" [attr.aria-label]="toggleThemeLabel" (click)="theme.toggleTheme()">
              <span [class]="theme.isDark() ? 'e-icons e-brightness' : 'e-icons e-circle-info'" aria-hidden="true"></span>
              <span class="shell-foot-row__text">{{ copy().darkMode }}</span>
              <span class="shell-switch" [class.is-on]="theme.isDark()" aria-hidden="true"><span class="shell-switch__knob"></span></span>
            </button>
            <div class="shell-usercard">
              @if (userMenuOpen()) {
                <div class="shell-usermenu ui-pop" role="menu" [attr.aria-label]="copy().userMenu">
                  <button type="button" role="menuitem" class="shell-usermenu__item" (click)="openAccount()">
                    <span class="e-icons e-user" aria-hidden="true"></span>{{ copy().account }}
                  </button>
                  <button type="button" role="menuitem" class="shell-usermenu__item" (click)="openFeedback()">
                    <span class="e-icons e-comment-show" aria-hidden="true"></span>{{ copy().feedback }}
                  </button>
                  <button type="button" role="menuitem" class="shell-usermenu__item" (click)="userMenuOpen.set(false); lockSession()">
                    <span class="e-icons e-lock" aria-hidden="true"></span>{{ lockLabel }}
                  </button>
                  <button type="button" role="menuitem" class="shell-usermenu__item" (click)="userMenuOpen.set(false); logout()">
                    <span class="e-icons e-export" aria-hidden="true"></span>{{ signOutLabel }}
                  </button>
                </div>
              }
              <button type="button" class="shell-usercard__btn ui-press" aria-haspopup="menu" [attr.aria-expanded]="userMenuOpen()" [attr.aria-label]="copy().userMenu" (click)="userMenuOpen.update((open) => !open)">
                <span class="shell-usercard__mark" aria-hidden="true">{{ userMark() }}</span>
                <span class="shell-usercard__who">
                  <strong>{{ session.user()?.name }}</strong>
                  <span class="fine">{{ roleLabel() }}</span>
                </span>
                <span class="e-icons e-chevron-up shell-usercard__chev" aria-hidden="true"></span>
              </button>
            </div>
          } @else {
          <div class="shell-nav__who">
            <span>{{ session.user()?.name }}</span>
            <span class="fine">{{ roleLabel() }}</span>
          </div>
          @if (!nestedMode()) {
            <app-sf-button
              [content]="copy().account"
              variant="outline"
              size="small"
              [cssClass]="navCollapsed() ? 'shell-logout is-compact' : 'shell-logout'"
              [iconCss]="navCollapsed() ? 'e-icons e-user' : ''"
              [ariaLabel]="copy().account"
              [title]="copy().account"
              [stateMotion]="true"
              (clicked)="openAccount()"
            />
            <app-sf-button
              [content]="lockLabel"
              variant="outline"
              size="small"
              [cssClass]="navCollapsed() ? 'shell-logout is-compact' : 'shell-logout'"
              [iconCss]="navCollapsed() ? 'e-icons e-lock' : ''"
              [ariaLabel]="lockLabel"
              [title]="lockLabel + ' (Ctrl+Shift+L)'"
              (clicked)="lockSession()"
            />
            <app-sf-button
              [content]="signOutLabel"
              variant="outline"
              size="small"
              [cssClass]="navCollapsed() ? 'shell-logout is-compact' : 'shell-logout'"
              [iconCss]="navCollapsed() ? 'e-icons e-export' : ''"
              [ariaLabel]="signOutLabel"
              [title]="signOutLabel"
              [stateMotion]="true"
              (clicked)="logout()"
            />
          }
          }
        </div>
        </div>
      </aside>

      @if (dockMode()) {
        <nav
          class="shell-dock"
          [class.is-visible]="navFolded()"
          [attr.aria-label]="navMainLabel"
          [attr.aria-hidden]="navFolded() ? null : 'true'"
          [attr.inert]="navFolded() ? null : ''"
        >
          <button type="button" class="shell-dock__btn shell-dock__expand" aria-expanded="false" [attr.aria-label]="expandMenuLabel" (click)="toggleNav()">
            <span class="e-icons e-chevron-right" aria-hidden="true"></span>
            <span class="shell-dock__tip" aria-hidden="true">{{ expandMenuLabel }} <kbd>Ctrl B</kbd></span>
          </button>
          <span class="shell-dock__sep" aria-hidden="true"></span>
          @for (item of flatItems(); track item.id) {
            <a
              class="shell-dock__btn"
              [routerLink]="item.route"
              [queryParams]="item.queryParams"
              [class.is-active]="isActive(item.route)"
              [attr.aria-label]="item.text"
              [attr.aria-current]="isActive(item.route) ? 'page' : null"
            >
              <span [class]="item.iconCss" aria-hidden="true"></span>
              <span class="shell-dock__tip" aria-hidden="true">{{ item.text }}</span>
            </a>
          }
          <span class="shell-dock__sep" aria-hidden="true"></span>
          <button type="button" class="shell-dock__btn" [attr.aria-label]="toggleThemeLabel" (click)="theme.toggleTheme()">
            <span [class]="theme.isDark() ? 'e-icons e-brightness' : 'e-icons e-circle-info'" aria-hidden="true"></span>
            <span class="shell-dock__tip" aria-hidden="true">{{ toggleThemeLabel }}</span>
          </button>
          <button type="button" class="shell-dock__btn" [attr.aria-label]="lockLabel" (click)="lockSession()">
            <span class="e-icons e-lock" aria-hidden="true"></span>
            <span class="shell-dock__tip" aria-hidden="true">{{ lockLabel }} <kbd>Ctrl Shift L</kbd></span>
          </button>
          <button type="button" class="shell-dock__btn" [attr.aria-label]="signOutLabel" (click)="logout()">
            <span class="e-icons e-export" aria-hidden="true"></span>
            <span class="shell-dock__tip" aria-hidden="true">{{ signOutLabel }}</span>
          </button>
        </nav>
      }

      <div class="shell-body">
        <header class="shell-chrome">
          <app-sf-app-bar class="shell-appbar-host" cssClass="shell-appbar" colorMode="Inherit" motion="none">
            @if (viewport.isMobile()) {
              <app-sf-button
                leading
                variant="flat"
                cssClass="e-round e-small e-icon-btn"
                iconCss="e-icons e-menu"
                [ariaLabel]="openMenuLabel"
                [title]="openMenuLabel"
                [stateMotion]="true"
                (clicked)="toggleNav()"
              />
            }
            <p class="shell-page"><span class="shell-page__root">{{ copy().workspace }}</span>{{ pageTitle() }}</p>
            <button type="button" class="shell-search" [attr.aria-label]="commandLabel" (click)="paletteOpen.set(true)">
              <span class="e-icons e-search" aria-hidden="true"></span>
              <span>{{ commandLabel }}</span>
              <kbd>{{ commandHint }}</kbd>
            </button>
            <app-notification-bell #bell trailing [count]="center.unread()" [expanded]="notifOpen()" (pressed)="toggleNotifications()" />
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
              (clicked)="appearance.toggleInspector()"
            />
            @if (!floatingMode()) {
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
            }
          </app-sf-app-bar>
          <nav #topNav class="shell-topnav" [attr.aria-label]="navMainLabel" [attr.aria-hidden]="appearance.layout() === 'top' ? null : 'true'">
            <span
              class="shell-topnav__indicator"
              aria-hidden="true"
              [class.is-ready]="topPill().ready"
              [class.is-tracking]="pillTracking()"
              [class.is-stretch]="topPill().stretch"
              [style.transform]="'translate3d(' + topPill().x + 'px, ' + topPill().y + 'px, 0)'"
              [style.width.px]="topPill().width"
              [style.height.px]="topPill().height"
            ></span>
            @for (item of flatItems(); track item.id) {
              <a
                [routerLink]="item.route"
                [queryParams]="item.queryParams"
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
      </div>
    </div>
    <app-command-palette [open]="paletteOpen()" (closed)="paletteOpen.set(false)" />
    @if (notifOpen()) {
      <button type="button" class="notif-backdrop" tabindex="-1" aria-hidden="true" (click)="closeNotifications(false)"></button>
      <div class="notif-pop">
        <app-notification-panel-tabs
          [items]="center.items()"
          footer=""
          (opened)="center.markRead($event.id)"
          (action)="onNoticeAction($event)"
          (markAll)="center.markAll()"
          (closed)="closeNotifications()"
        />
      </div>
    }
    @if (inspectorMounted()) {
      <button
        type="button"
        class="appearance-backdrop"
        [class.is-open]="appearance.inspectorOpen()"
        [attr.aria-label]="closeLabel"
        [attr.tabindex]="appearance.inspectorOpen() ? 0 : -1"
        (click)="appearance.toggleInspector(false)"
      ></button>
      <div
        class="appearance-dock"
        role="complementary"
        [class.is-open]="appearance.inspectorOpen()"
        [attr.aria-label]="appearanceOpenLabel"
        [attr.aria-hidden]="appearance.inspectorOpen() ? null : 'true'"
        [attr.inert]="appearance.inspectorOpen() ? null : ''"
      >
        <app-appearance-panel group="shell" />
      </div>
    }
    <app-modal-account [(open)]="accountOpen" (lockRequested)="lockSession()" (signOutRequested)="logout()" />
    <app-modal-feedback [(open)]="feedbackOpen" (saved)="onFeedbackSaved()" />
    <app-confirm-host />
    <ejs-toast #toast position="toastPosition" [showCloseButton]="true" />
  `,
  styles: `
    :host {
      display: block;
      /* dvh last: the fallback is only for browsers without it, and 100vh would sit under a phone's address bar. */
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
    }
    .skip-link {
      position: absolute;
      left: 12px;
      top: -48px;
      z-index: 2000;
      padding: var(--space-2) var(--space-3);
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
      overflow: hidden;
      /* Expanding: the rail widens first, the labels fade in after (see .shell-nav__text). */
      transition:
        width var(--ui-dur-layout) var(--ui-ease-layout),
        flex-basis var(--ui-dur-layout) var(--ui-ease-layout),
        padding var(--ui-dur-layout) var(--ui-ease-layout),
        transform var(--ui-dur-layout) var(--ui-ease-layout),
        opacity var(--ui-dur-layout) var(--ui-ease-layout),
        visibility var(--ui-dur-layout) linear,
        border-radius var(--ui-dur-layout) var(--ui-ease-layout),
        border-color var(--ui-dur-layout) var(--ui-ease-layout),
        box-shadow var(--ui-dur-layout) var(--ui-ease-layout),
        background var(--ui-dur-layout) var(--ui-ease-layout);
    }
    .shell.is-collapsed .shell-nav {
      width: var(--shell-nav-collapsed);
      flex-basis: var(--shell-nav-collapsed);
      /* Collapsing: labels fade out first, then the rail narrows. */
      transition:
        width var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        flex-basis var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        padding var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        transform var(--ui-dur-layout) var(--ui-ease-layout),
        opacity var(--ui-dur-layout) var(--ui-ease-layout),
        visibility var(--ui-dur-layout) linear,
        border-radius var(--ui-dur-layout) var(--ui-ease-layout),
        border-color var(--ui-dur-layout) var(--ui-ease-layout),
        box-shadow var(--ui-dur-layout) var(--ui-ease-layout),
        background var(--ui-dur-layout) var(--ui-ease-layout);
    }
    .shell-brand {
      display: flex;
      align-items: center;
      margin-bottom: var(--space-5);
      padding: 0 var(--space-1-5);
      flex: none;
      white-space: nowrap;
    }
    /* Head with the collapse button: a row when open, mark over button when the rail is 80px wide. */
    .shell-brand.has-toggle {
      position: relative;
      box-sizing: content-box;
      height: 32px;
      align-items: flex-start;
      padding-left: var(--space-1-5);
      padding-right: var(--space-8);
      transition:
        height var(--ui-dur-layout) var(--ui-ease-layout),
        padding var(--ui-dur-layout) var(--ui-ease-layout);
    }
    .shell.is-collapsed .shell-brand.has-toggle {
      height: 68px;
      padding-left: var(--space-3);
      padding-right: var(--space-3);
      transition:
        height var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        padding var(--ui-dur-layout) var(--ui-ease-layout) 100ms;
    }
    .shell-nav__toggle {
      position: absolute;
      top: 2px;
      left: calc(100% - 34px);
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: var(--radius-nested);
      font-size: var(--text-sm);
      color: var(--nav-ink-muted);
      background: color-mix(in srgb, var(--nav-ink) 8%, transparent);
      cursor: pointer;
      transition:
        top var(--ui-dur-layout) var(--ui-ease-layout),
        left var(--ui-dur-layout) var(--ui-ease-layout),
        color var(--ui-dur) var(--ui-ease-layout),
        background-color var(--ui-dur) var(--ui-ease-layout);
    }
    .shell-nav__toggle .e-icons {
      transition: transform var(--ui-dur-layout) var(--ui-ease-layout);
    }
    .shell.is-collapsed .shell-nav__toggle {
      top: 40px;
      left: calc(50% - 14px);
      transition:
        top var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        left var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        color var(--ui-dur) var(--ui-ease-layout),
        background-color var(--ui-dur) var(--ui-ease-layout);
    }
    .shell.is-collapsed .shell-nav__toggle .e-icons { transform: rotate(180deg); }
    .shell-nav__toggle:hover {
      color: var(--nav-ink);
      background: color-mix(in srgb, var(--nav-ink) 16%, transparent);
    }
    .shell-nav__toggle:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--nav-ink) 72%, transparent);
      outline-offset: 2px;
    }
    .shell-brand__text,
    .shell-nav__text {
      display: inline-block;
      overflow: hidden;
      white-space: nowrap;
      max-width: 180px;
      margin-left: var(--space-2-5);
      opacity: 1;
      transition:
        max-width var(--ui-dur-layout) var(--ui-ease-layout),
        margin-left var(--ui-dur-layout) var(--ui-ease-layout),
        opacity var(--ui-dur-layout) var(--ui-ease-layout) 160ms;
    }
    .shell.is-collapsed .shell-brand__text,
    .shell.is-collapsed .shell-nav__text {
      max-width: 0;
      margin-left: 0;
      opacity: 0;
      transition:
        max-width var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        margin-left var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        opacity var(--ui-dur) var(--ui-ease-layout);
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
      box-shadow: 0 6px 16px -8px color-mix(in srgb, var(--scrim) 60%, transparent);
    }
    .shell-nav__label {
      margin: var(--space-2) var(--space-2) var(--space-1-5);
      max-height: 24px;
      overflow: hidden;
      white-space: nowrap;
      font-size: var(--text-xs);
      letter-spacing: var(--tracking-label);
      opacity: 0.75;
      transition:
        max-height var(--ui-dur-layout) var(--ui-ease-layout),
        margin var(--ui-dur-layout) var(--ui-ease-layout),
        opacity var(--ui-dur-layout) var(--ui-ease-layout) 160ms;
    }
    .shell.is-collapsed .shell-nav__label {
      max-height: 0;
      margin-block: 0;
      opacity: 0;
      transition:
        max-height var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        margin var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        opacity var(--ui-dur) var(--ui-ease-layout);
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
      /* Width follows the rail through CSS, so collapse and expand carry the pill with no JS lag. */
      width: 100%;
      border-radius: var(--radius-nested);
      background: var(--nav-pill);
      pointer-events: none;
      opacity: 0;
      z-index: 0;
    }
    /* Liquid move: the pill's leading edge races ahead, then the trailing edge flows after it. */
    .shell-nav__indicator.is-ready {
      opacity: 1;
      transition:
        transform 520ms var(--ease-spring-soft),
        height 520ms var(--ease-spring-soft),
        opacity var(--ui-dur) ease;
    }
    .shell-nav__indicator.is-ready.is-stretch {
      transition:
        transform 220ms cubic-bezier(0.3, 0.7, 0.2, 1),
        height 220ms cubic-bezier(0.3, 0.7, 0.2, 1),
        opacity var(--ui-dur) ease;
    }
    .shell-nav__indicator.is-ready.is-tracking { transition: opacity var(--ui-dur) ease; }
    .shell-nav__item {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      white-space: nowrap;
      color: var(--nav-ink-muted);
      text-decoration: none;
      padding: var(--space-2) var(--space-2-5);
      border-radius: var(--radius-nested);
      margin-bottom: var(--space-1);
      transition: color var(--ui-dur) var(--ui-ease-layout), background-color var(--ui-dur) var(--ui-ease-layout);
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
    .shell-nav__who {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      max-height: 64px;
      overflow: hidden;
      white-space: nowrap;
      transition:
        max-height var(--ui-dur-layout) var(--ui-ease-layout),
        margin var(--ui-dur-layout) var(--ui-ease-layout),
        opacity var(--ui-dur-layout) var(--ui-ease-layout) 160ms;
    }
    .shell.is-collapsed .shell-nav__who {
      max-height: 0;
      margin-bottom: calc(var(--space-2) * -1);
      opacity: 0;
      transition:
        max-height var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        margin var(--ui-dur-layout) var(--ui-ease-layout) 140ms,
        opacity var(--ui-dur) var(--ui-ease-layout);
    }
    .shell-nav__foot .fine { opacity: 0.75; font-size: var(--text-xs); }

    /* The panel wrapper is transparent to layout everywhere except the nested sidebar. */
    .shell-nav__panel { display: contents; }
    .nest-dot {
      flex: none;
      width: 16px;
      height: 16px;
      display: grid;
      place-items: center;
    }
    .nest-dot::before {
      content: '';
      width: 5px;
      height: 5px;
      border-radius: var(--radius-pill);
      background: currentColor;
      opacity: 0.6;
    }
    /*
     * Nested sidebar: layer 1 is the icon rail, layer 2 a fixed-width panel. The aside still animates its
     * own width (rail + panel <-> rail), and the panel is clipped and faded, so collapsing feels like the
     * other layouts.
     */
    .shell[data-layout='nested']:not(.is-mobile) {
      --shell-nav-width: calc(var(--nest-rail) + var(--nest-panel));
      --shell-nav-collapsed: var(--nest-rail);
    }
    .shell[data-layout='nested']:not(.is-mobile) .shell-nav {
      flex-direction: row;
      padding: 0;
    }
    .shell[data-layout='nested']:not(.is-mobile) .shell-nav__panel {
      display: flex;
      flex-direction: column;
      flex: none;
      width: var(--nest-panel);
      min-width: 0;
      height: 100%;
      box-sizing: border-box;
      padding: var(--space-4) var(--space-3);
      opacity: 1;
      transform: none;
      transition:
        opacity var(--ui-dur-layout) var(--ui-ease-layout) 160ms,
        transform var(--ui-dur-layout) var(--ui-ease-layout) 100ms,
        visibility 0s linear 0s;
    }
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-nav__panel {
      opacity: 0;
      transform: translateX(calc(var(--space-4) * -1));
      visibility: hidden;
      pointer-events: none;
      transition:
        opacity var(--ui-dur) var(--ui-ease-layout),
        transform var(--ui-dur-layout) var(--ui-ease-layout),
        visibility 0s linear 160ms;
    }
    /* The whole panel fades as one, so its rows keep their open shape while the rail narrows. */
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-brand__text,
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-nav__text {
      max-width: 180px;
      margin-left: var(--space-2-5);
      opacity: 1;
      transition: none;
    }
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-brand__text { margin-left: 0; }
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-nav__item { justify-content: flex-start; }
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-nav__label {
      max-height: 24px;
      margin: var(--space-2) var(--space-2) var(--space-1-5);
      opacity: 0.75;
      transition: none;
    }
    .shell[data-layout='nested']:not(.is-mobile).is-collapsed .shell-nav__who {
      max-height: none;
      margin-bottom: 0;
      opacity: 1;
      transition: none;
    }
    /* The mark lives on the rail; only the copy inside the panel head is hidden. */
    .shell[data-layout='nested']:not(.is-mobile) .shell-brand .shell-brand__mark { display: none; }
    .shell[data-layout='nested']:not(.is-mobile) .shell-brand__text { margin-left: 0; }
    .shell[data-layout='nested']:not(.is-mobile) .shell-brand { margin-bottom: var(--space-4); }
    .shell[data-layout='nested']:not(.is-mobile) .shell-nav__who { max-height: none; }
    /* Layer-2 links cross-fade in when the group changes (opacity only, so pill measuring stays exact). */
    .nest-swap {
      animation: nest-swap var(--ui-dur-layout) var(--ui-ease-layout) both;
      animation-delay: min(calc(var(--i, 0) * 18ms), 240ms);
    }
    @keyframes nest-swap {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .nest-swap { animation: none; }
    }
    :host-context(html[data-motion='reduce']) .nest-swap { animation: none; }
    :host-context(html[data-motion='full']) .nest-swap {
      animation: nest-swap var(--ui-dur-layout) var(--ui-ease-layout) both;
      animation-delay: min(calc(var(--i, 0) * 18ms), 240ms);
    }
    /*
     * Inset layout, Sylva style: the panel keeps its width and fades away (rows first, glass last)
     * while the body slides over it; a round dock fades in at the left edge.
     */
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-body { position: relative; z-index: 1; }
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-nav {
      transition:
        margin-right var(--dur-flow) var(--ease-inout-soft),
        transform 600ms var(--ui-ease),
        opacity 360ms var(--ui-ease) 80ms,
        visibility 0s linear 0s;
    }
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-nav__item,
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-nav__label,
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-brand,
    .shell:is([data-layout='inset'], [data-layout='floating']):not(.is-mobile) .shell-nav__foot {
      transition:
        opacity 320ms var(--ui-ease) calc(140ms + var(--i, 0) * 24ms),
        color var(--ui-dur) var(--ui-ease-layout),
        background-color var(--ui-dur) var(--ui-ease-layout);
    }
    .shell-nav__foot { --i: 8; }
    .shell.is-folded .shell-nav {
      margin-right: calc(var(--shell-dock-w) - var(--shell-nav-width));
      opacity: 0;
      transform: translateX(-18px);
      visibility: hidden;
      pointer-events: none;
      transition:
        margin-right var(--dur-flow) var(--ease-inout-soft),
        transform 600ms var(--ui-ease) 120ms,
        opacity 380ms var(--ui-ease) 240ms,
        visibility 0s linear 620ms;
    }
    .shell.is-folded .shell-nav__item,
    .shell.is-folded .shell-nav__label,
    .shell.is-folded .shell-brand,
    .shell.is-folded .shell-nav__foot {
      opacity: 0;
      transition:
        opacity var(--ui-dur) var(--ui-ease) calc(var(--i, 0) * 18ms),
        color var(--ui-dur) var(--ui-ease-layout),
        background-color var(--ui-dur) var(--ui-ease-layout);
    }
    .shell-dock {
      position: absolute;
      z-index: 2;
      left: 12px;
      top: 50%;
      width: var(--shell-dock-w);
      max-height: calc(100% - 24px);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-0-5);
      padding: var(--space-2);
      border-radius: var(--radius-pill);
      color: var(--nav-ink);
      background: linear-gradient(180deg, var(--nav-grad-from) 0%, var(--nav-grad-to) 100%);
      border: 1px solid color-mix(in srgb, var(--nav-ink) 10%, transparent);
      box-shadow: var(--shadow-card);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translate(-36px, -50%);
      transition:
        transform 900ms var(--ease-out-expo),
        opacity 260ms var(--ui-ease),
        visibility 0s linear 900ms;
    }
    .shell-dock.is-visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translate(0, -50%);
      transition:
        transform 900ms var(--ease-out-expo) 260ms,
        opacity 500ms var(--ui-ease) 260ms,
        visibility 0s linear 0s;
    }
    .shell-dock__btn {
      position: relative;
      width: 44px;
      height: 44px;
      flex: none;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: 50%;
      font-size: var(--text-md);
      color: var(--nav-ink-muted);
      background: transparent;
      text-decoration: none;
      cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease), color var(--ui-dur) var(--ui-ease);
    }
    .shell-dock__btn:hover,
    .shell-dock__btn:focus-visible {
      color: var(--nav-ink);
      background: color-mix(in srgb, var(--nav-ink) 12%, transparent);
    }
    .shell-dock__btn:focus-visible { outline: 2px solid color-mix(in srgb, var(--nav-ink) 72%, transparent); outline-offset: 1px; }
    .shell-dock__btn.is-active { color: var(--nav-ink); background: var(--nav-pill); }
    .shell-dock__btn.is-active::after {
      content: '';
      position: absolute;
      top: 50%;
      right: 3px;
      width: 5px;
      height: 5px;
      margin-top: -2.5px;
      border-radius: 50%;
      background: var(--primary-bright, currentColor);
      box-shadow: 0 0 0 1.5px var(--nav-grad-to);
    }
    .shell-dock__sep {
      flex: none;
      width: 26px;
      height: 1px;
      margin: var(--space-1) 0;
      background: color-mix(in srgb, var(--nav-ink) 16%, transparent);
    }
    .shell-dock__tip {
      position: absolute;
      left: calc(100% + 14px);
      top: 50%;
      translate: 0 -50%;
      padding: var(--space-1-5) var(--space-2-5);
      border-radius: var(--radius-sm);
      font-size: var(--text-xs);
      font-weight: 600;
      white-space: nowrap;
      color: var(--ink);
      background: var(--surface-glass-strong);
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
      border: 1px solid var(--border-glass);
      box-shadow: var(--shadow-floating);
      pointer-events: none;
      opacity: 0;
      transition: opacity var(--ui-dur) var(--ui-ease);
    }
    .shell-dock__tip kbd { margin-left: var(--space-1); font: inherit; opacity: 0.6; }
    .shell-dock__btn:hover .shell-dock__tip,
    .shell-dock__btn:focus-visible .shell-dock__tip { opacity: 1; }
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
      gap: var(--space-2-5);
      min-width: min(360px, 46vw);
      min-height: 36px;
      padding: 0 var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--surface) 80%, transparent);
      color: var(--header-muted, var(--muted));
      font: inherit;
      cursor: pointer;
      transition:
        border-color var(--ui-dur) var(--ui-ease-layout),
        background-color var(--ui-dur) var(--ui-ease-layout),
        box-shadow var(--ui-dur) var(--ui-ease-layout);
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
      font-size: var(--text-xs);
      color: var(--header-muted, var(--muted));
    }
    .shell-page {
      margin: 0 var(--space-3) 0 var(--space-1);
      min-width: 0;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--header-ink, var(--ink));
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .shell-user {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      margin-left: var(--space-2);
      min-width: 0;
    }
    /* Notification panel: a popover under the bell; a transparent layer behind it closes it on outside click. */
    .notif-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-nav);
      border: 0;
      background: transparent;
      cursor: default;
    }
    .notif-pop {
      position: fixed;
      z-index: calc(var(--z-nav) + 1);
      top: 64px;
      inset-inline-end: var(--space-4);
      width: min(420px, calc(100vw - var(--space-4)));
      max-height: calc(100dvh - 80px);
    }
    @media (max-width: 640px) {
      .notif-pop { top: 56px; inset-inline: var(--space-2); width: auto; }
    }
    .shell-user__mark {
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary) 18%, transparent);
      color: var(--header-ink, var(--ink));
      font-size: var(--text-sm);
      font-weight: 700;
    }
    .shell-user__name {
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: var(--text-sm);
      color: var(--header-muted, var(--muted));
    }
    /* Floating layout foot: Sylva-style rows, dark-mode switch and user card with a small menu. */
    .shell-nav__foot.is-floating {
      gap: var(--space-1);
      padding: var(--space-2) 0 0;
      border-top: 0;
    }
    .shell-foot-row {
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      width: 100%;
      padding: var(--space-2) var(--space-2-5);
      border: 0;
      border-radius: var(--radius-nested);
      background: transparent;
      color: var(--nav-ink-muted);
      font: inherit;
      font-size: var(--text-sm);
      text-align: left;
      cursor: pointer;
      transition: color var(--ui-dur) var(--ui-ease), background-color var(--ui-dur) var(--ui-ease);
    }
    .shell-foot-row:hover {
      color: var(--nav-ink);
      background: color-mix(in srgb, var(--nav-ink) 8%, transparent);
    }
    .shell-foot-row:focus-visible,
    .shell-usercard__btn:focus-visible,
    .shell-usermenu__item:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--primary-bright) 72%, transparent);
      outline-offset: 2px;
    }
    .shell-foot-row__text { flex: 1 1 auto; min-width: 0; }
    .shell-switch {
      flex: none;
      display: flex;
      width: 34px;
      height: 20px;
      padding: 2px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--nav-ink) 20%, transparent);
      transition: background-color var(--ui-dur) var(--ui-ease);
    }
    .shell-switch.is-on { background: var(--primary); }
    .shell-switch__knob {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--surface);
      box-shadow: var(--shadow-pill);
      transition: transform var(--ui-dur) var(--ui-ease);
    }
    .shell-switch.is-on .shell-switch__knob { transform: translateX(14px); }
    .shell-usercard { position: relative; margin-top: var(--space-1); }
    .shell-usercard__btn {
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      width: 100%;
      padding: var(--space-2);
      border: 1px solid color-mix(in srgb, var(--nav-ink) 12%, transparent);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--nav-ink) 6%, transparent);
      color: var(--nav-ink);
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease), border-color var(--ui-dur) var(--ui-ease);
    }
    .shell-usercard__btn:hover { background: color-mix(in srgb, var(--nav-ink) 11%, transparent); }
    .shell-usercard__mark {
      flex: none;
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary) 30%, transparent);
      color: var(--nav-ink);
      font-weight: 700;
    }
    .shell-usercard__who {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-width: 0;
      line-height: 1.25;
    }
    .shell-usercard__who strong {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: var(--text-sm);
    }
    .shell-usercard__chev {
      flex: none;
      font-size: var(--text-xs);
      opacity: 0.7;
      transition: transform var(--ui-dur) var(--ui-ease);
    }
    .shell-usercard__btn[aria-expanded='true'] .shell-usercard__chev { transform: rotate(180deg); }
    .shell-usermenu {
      position: absolute;
      z-index: 3;
      left: 0;
      right: 0;
      bottom: calc(100% + var(--space-2));
      display: flex;
      flex-direction: column;
      gap: var(--space-0-5);
      padding: var(--space-1-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: var(--surface-glass-strong);
      color: var(--ink);
      box-shadow: var(--shadow-floating);
    }
    .shell-usermenu__item {
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      padding: var(--space-2) var(--space-2-5);
      border: 0;
      border-radius: var(--radius-nested);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--text-sm);
      text-align: left;
      cursor: pointer;
    }
    .shell-usermenu__item:hover { background: var(--surface-glass-hover); }
    .shell-page__root { display: none; }
    .shell-nav__foot ::ng-deep .shell-logout.e-btn {
      color: var(--nav-ink);
      border-color: color-mix(in srgb, var(--nav-ink) 55%, transparent);
      background: transparent;
    }
    /* Rail width has no room for the label, so the button shrinks to its icon. */
    .shell.is-collapsed .shell-nav__foot app-sf-button { display: block; }
    .shell-nav__foot ::ng-deep .shell-logout.is-compact.e-btn {
      width: 100%;
      min-width: 0;
      padding-inline: 0;
      font-size: 0;
    }
    .shell-nav__foot ::ng-deep .shell-logout.is-compact .e-btn-icon {
      margin: 0;
      font-size: var(--text-md);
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
      /* Full-width scroll pane (so the scrollbar sits at the edge); content is centred by the inline padding. */
      padding: var(--shell-main-pad);
      padding-inline: max(var(--shell-main-pad), calc((100% - var(--content-max)) / 2));
      scrollbar-gutter: stable;
      scrollbar-width: thin;
    }
    .shell-main:focus { outline: none; }
    .shell-backdrop {
      position: fixed;
      inset: 0;
      border: 0;
      background: color-mix(in srgb, var(--scrim) 50%, transparent);
      z-index: calc(var(--z-nav) - 10);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition:
        opacity var(--ui-dur-layout) var(--ui-ease-layout),
        visibility var(--ui-dur-layout) linear;
    }
    .shell-backdrop.is-visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
    @media (max-width: 900px) {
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
        visibility: hidden;
      }
      .shell-nav.is-open { transform: none; visibility: visible; }
      .shell.is-collapsed .shell-nav {
        width: min(var(--shell-nav-width), 86vw);
      }
      .shell-main { padding: var(--shell-main-pad-mobile); }
      .shell-search span:not(.e-icons) { display: none; }
      .shell-search { min-width: 36px; justify-content: center; padding: 0 var(--space-2-5); }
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
  protected readonly nestedGroups = computed(() => navGroupsForRole(this.session.role()));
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
    localeSignal();
    return {
      nav: t('navGroupsLabel'),
      lock: this.copy().lockSession,
      signOut: this.copy().signOut,
      toggle: this.navCollapsed() ? this.copy().expandMenu : this.copy().collapseMenu,
    };
  });
  /** One-shot entrance choreography for the chrome (top bar, menu rows, dock); cleared after it plays. */
  protected readonly booting = signal(!prefersReducedMotion());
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
  protected readonly sections = computed(() => navForRole(this.session.role()));
  protected readonly flatItems = computed(() => this.sections().flatMap((section) => section.items));
  /** Row order drives the staggered fade when the inset sidebar folds into the dock. */
  protected readonly navOrder = computed(() => new Map(this.flatItems().map((item, index) => [item.id, index])));
  protected readonly productName = environment.productName;
  protected readonly productMark = environment.productMark;
  protected readonly copy = computed(() => {
    localeSignal();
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
    localeSignal();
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
    localeSignal();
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
    if (liquid && prev.ready && !this.reducedMotion() && !this.samePill(prev, next)) {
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

  private reducedMotion(): boolean {
    const mode = document.documentElement.dataset['motion'];
    if (mode === 'reduce') return true;
    if (mode === 'full') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    this.accountOpen.set(true);
  }

  protected openFeedback(): void {
    this.userMenuOpen.set(false);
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
