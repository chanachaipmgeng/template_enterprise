import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { t } from '../../core/i18n';
import { PreferencesService } from '../../core/preferences';
import { safeReturnUrl } from '../../core/return-url';
import { AccessRole, SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { CountUpDirective } from '../../shared/motion/count-up';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { environment } from '../../../environments/environment';
import { LOGIN_ROLES, roleCounter, roleForKey, roleIndex, stepRole } from './login-roles';

interface RoleView {
  readonly label: string;
  readonly title: string;
  readonly lead: string;
  readonly perks: string;
}

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective, MotionWrapperComponent, SfButtonComponent],
  template: `
    <div class="login-shell">
      <!-- Soft blurred color fields behind the card. They drift slowly and stop when motion is reduced. -->
      <div class="login-backdrop" aria-hidden="true">
        <span class="login-blob login-blob--a"></span>
        <span class="login-blob login-blob--b"></span>
        <span class="login-blob login-blob--c"></span>
      </div>

      <header class="login-tools ui-pop">
        <div class="login-lang" role="group" [attr.aria-label]="copy().language">
          <button
            type="button"
            class="ui-chip ui-press"
            [class.is-active]="prefs.locale() === 'th'"
            [attr.aria-pressed]="prefs.locale() === 'th'"
            (click)="prefs.setLocale('th')"
          >
            {{ copy().thai }}
          </button>
          <button
            type="button"
            class="ui-chip ui-press"
            [class.is-active]="prefs.locale() === 'en'"
            [attr.aria-pressed]="prefs.locale() === 'en'"
            (click)="prefs.setLocale('en')"
          >
            {{ copy().english }}
          </button>
        </div>
        <button type="button" class="ui-chip ui-press" (click)="theme.toggleTheme()">
          {{ theme.isDark() ? copy().lightMode : copy().darkMode }}
        </button>
      </header>

      <main class="login-stage">
        <!-- One grain-textured gradient per role (ui-grain, patterns.css). They cross-fade as the tab changes. -->
        <div class="login-art ui-rise" aria-hidden="true">
          @for (r of roles; track r) {
            <span class="login-art__layer ui-motion" [class]="'art-' + r" [class.is-on]="role() === r"></span>
          }
          <span class="ui-grain"></span>
        </div>

        <app-motion-wrapper class="login-card-wrap" variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card ui-glass-card" [attr.aria-label]="copy().loginTitle" (submit)="enter($event)">
            <div class="login-brand">
              <span class="ui-brand-mark ui-pop" aria-hidden="true">{{ productMark }}</span>
              <span class="login-brand__text">
                <strong>{{ copy().productName }}</strong>
                <span class="login-kicker">{{ copy().loginEyebrow }}</span>
              </span>
            </div>

            <div class="login-tabs" role="tablist" [attr.aria-label]="copy().roleLabel">
              @for (r of roles; track r) {
                <button
                  type="button"
                  role="tab"
                  class="login-tab ui-btn-reset ui-motion ui-focus"
                  [id]="'login-tab-' + r"
                  aria-controls="login-panel"
                  [class.is-active]="role() === r"
                  [attr.aria-selected]="role() === r"
                  [attr.tabindex]="role() === r ? 0 : -1"
                  (click)="setRole(r)"
                  (keydown)="onTabKey($event)"
                >
                  {{ views()[r].label }}
                </button>
              }
            </div>

            <div class="login-panel" id="login-panel" role="tabpanel" [attr.aria-labelledby]="'login-tab-' + role()">
              <!-- Each role keeps its own slot, so changing tabs recreates the body and the rise plays again. -->
              @for (r of roles; track r) {
                @if (role() === r) {
                  <div class="login-panel__body">
                    <p class="ui-eyebrow ui-rise">{{ current().label }}</p>
                    <h1 class="login-title ui-rise" style="--i: 1">{{ current().title }}</h1>
                    <p class="login-lead ui-rise" style="--i: 2">{{ current().lead }}</p>
                    <div class="login-actions ui-rise" style="--i: 3">
                      <app-sf-button
                        [content]="copy().loginAction"
                        variant="primary"
                        [stateMotion]="true"
                        (clicked)="enter($event)"
                      />
                      <button
                        type="button"
                        class="login-link ui-btn-reset ui-motion ui-focus"
                        aria-controls="login-perks"
                        [attr.aria-expanded]="perksOpen()"
                        (click)="perksOpen.set(!perksOpen())"
                      >
                        {{ perksOpen() ? copy().perksHide : copy().perksShow }}
                      </button>
                    </div>
                    @if (perksOpen()) {
                      <p id="login-perks" class="login-perks ui-fade">{{ current().perks }}</p>
                    }
                  </div>
                }
              }
            </div>
            <p class="fine login-note ui-fade">{{ copy().loginDemoNote }}</p>
          </form>
        </app-motion-wrapper>

        <div class="login-pager ui-rise" style="--i: 2">
          <span class="login-counter">
            <span class="ui-visually-hidden" aria-live="polite">{{ counter() }}</span>
            <span aria-hidden="true">
              <span class="tabular-nums" [appCountUp]="rolePad()" [countUpDuration]="520">{{ rolePad() }}</span>
              / 03
            </span>
          </span>
          <button
            type="button"
            class="login-arrow ui-btn-reset ui-motion ui-press ui-focus"
            [attr.aria-label]="copy().rolePrev"
            (click)="step(-1)"
          >
            <span aria-hidden="true">&larr;</span>
          </button>
          <button
            type="button"
            class="login-arrow login-arrow--next ui-btn-reset ui-motion ui-press ui-focus"
            [attr.aria-label]="copy().roleNext"
            (click)="step(1)"
          >
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </main>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100%; }
    .login-shell {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      min-height: 100dvh;
      display: grid;
      grid-template-rows: auto 1fr;
      padding: max(var(--space-4), env(safe-area-inset-top, 0px))
        max(var(--space-4), env(safe-area-inset-right, 0px))
        max(var(--space-5), env(safe-area-inset-bottom, 0px))
        max(var(--space-4), env(safe-area-inset-left, 0px));
    }

    /* Backdrop: blurred fields in our palette, plus a vignette that keeps the card readable. */
    .login-backdrop { position: absolute; inset: 0; z-index: var(--z-below); pointer-events: none; }
    .login-backdrop::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(
        ellipse at 50% 45%,
        transparent 40%,
        color-mix(in srgb, var(--paper) 55%, transparent) 100%
      );
    }
    .login-blob {
      position: absolute;
      width: 52vmax;
      height: 52vmax;
      border-radius: 50%;
      filter: blur(60px);
      opacity: 0.85;
      animation: login-float var(--atmosphere-drift, 46s) ease-in-out infinite alternate;
      will-change: transform;
    }
    .login-blob--a {
      top: -22vmax;
      left: -14vmax;
      background: radial-gradient(circle, color-mix(in srgb, var(--brand-2) 42%, transparent), transparent 66%);
    }
    .login-blob--b {
      right: -18vmax;
      top: 6vmax;
      background: radial-gradient(circle, color-mix(in srgb, var(--ai-accent) 36%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 0.8);
      animation-direction: alternate-reverse;
    }
    .login-blob--c {
      bottom: -26vmax;
      left: 24vmax;
      background: radial-gradient(circle, color-mix(in srgb, var(--coral) 26%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 1.2);
    }
    @keyframes login-float {
      from { transform: translate3d(-4%, -3%, 0) scale(1); }
      to { transform: translate3d(5%, 4%, 0) scale(1.1); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .login-blob { animation: none; }
    }
    :host-context(html[data-motion='reduce']) .login-blob { animation: none; }

    .login-tools {
      justify-self: end;
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      margin-bottom: var(--space-4);
    }
    .login-lang { display: flex; gap: var(--space-1-5); }

    /* Stage: the artwork and the card share one grid cell. The card sits on the left and overlaps the artwork. */
    .login-stage {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto;
      align-content: center;
      width: min(62rem, 100%);
      margin-inline: auto;
      padding-bottom: var(--space-4);
    }
    .login-art {
      grid-area: 1 / 1;
      justify-self: end;
      position: relative;
      overflow: hidden;
      width: min(40rem, 68%);
      height: clamp(26rem, 62vh, 34rem);
      border-radius: var(--radius-rail);
      border: 1px solid var(--border-glass);
      background: color-mix(in srgb, var(--surface) 80%, var(--brand-2) 8%);
      box-shadow: var(--shadow-floating);
    }
    .login-art__layer { position: absolute; inset: 0; opacity: 0; filter: saturate(1.35); }
    .login-art__layer.is-on { opacity: 1; }
    .art-admin {
      background:
        radial-gradient(62% 70% at 24% 72%, color-mix(in srgb, var(--brand-2) 78%, transparent), transparent 70%),
        radial-gradient(56% 62% at 82% 28%, color-mix(in srgb, var(--ai-accent) 72%, transparent), transparent 70%),
        radial-gradient(48% 48% at 62% 92%, color-mix(in srgb, var(--coral) 62%, transparent), transparent 72%);
    }
    .art-lead {
      background:
        radial-gradient(60% 66% at 76% 76%, color-mix(in srgb, var(--coral) 74%, transparent), transparent 70%),
        radial-gradient(56% 64% at 20% 26%, color-mix(in srgb, var(--primary) 70%, transparent), transparent 70%),
        radial-gradient(46% 46% at 58% 8%, color-mix(in srgb, var(--ai-accent) 58%, transparent), transparent 72%);
    }
    .art-member {
      background:
        radial-gradient(62% 68% at 70% 26%, color-mix(in srgb, var(--primary-bright) 70%, transparent), transparent 70%),
        radial-gradient(54% 60% at 18% 78%, color-mix(in srgb, var(--ai-accent) 66%, transparent), transparent 70%),
        radial-gradient(46% 48% at 86% 90%, color-mix(in srgb, var(--brand-2) 60%, transparent), transparent 72%);
    }
    .login-card-wrap {
      grid-area: 1 / 1;
      justify-self: start;
      align-self: center;
      width: min(26rem, 50%);
      margin-top: var(--space-7);
    }
    .login-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-6);
      background: color-mix(in srgb, var(--surface) 72%, transparent);
      -webkit-backdrop-filter: blur(26px) saturate(170%);
      backdrop-filter: blur(26px) saturate(170%);
    }
    .login-brand { display: flex; align-items: center; gap: var(--space-2-5); }
    .login-brand__text { display: grid; line-height: 1.2; }
    .login-brand__text strong { font-size: var(--text-md); }
    .login-kicker {
      color: var(--primary-bright);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
    }

    /* Tabs: the three roles. The active tab carries the underline. */
    .login-tabs {
      display: flex;
      gap: var(--space-4);
      border-bottom: 1px solid var(--border-glass);
    }
    .login-tab {
      min-height: 40px;
      margin-bottom: -1px;
      padding: var(--space-1-5) 0;
      border-bottom: 2px solid transparent;
      color: var(--muted);
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .login-tab:hover { color: var(--ink); }
    .login-tab.is-active { color: var(--ink); border-bottom-color: var(--primary); }

    .login-panel { min-height: 12.5rem; }
    .login-panel__body { display: grid; gap: var(--space-2-5); align-content: start; }
    .login-panel__body .ui-eyebrow { margin: 0; }
    .login-title {
      margin: 0;
      font-size: clamp(1.5rem, 1.2rem + 1.2vw, 1.95rem);
      letter-spacing: -0.03em;
      line-height: 1.2;
    }
    .login-lead { margin: 0; color: var(--muted); font-size: var(--text-md); line-height: 1.55; }
    .login-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); margin-top: var(--space-1-5); }
    .login-actions app-sf-button { display: block; }
    .login-actions ::ng-deep .e-btn {
      min-height: 44px;
      padding-inline: var(--space-5);
      border-radius: var(--radius-pill);
      font-weight: 700;
    }
    .login-link {
      min-height: 32px;
      border-bottom: 1px solid color-mix(in srgb, var(--ink) 40%, transparent);
      color: var(--ink);
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .login-link:hover { border-bottom-color: var(--ink); }
    .login-perks {
      margin: 0;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-nested);
      background: color-mix(in oklab, var(--primary) 10%, transparent);
      font-size: var(--text-sm);
      line-height: 1.5;
    }
    .login-note { margin: 0; }

    /* Counter and arrows under the card. */
    .login-pager {
      grid-area: 2 / 1;
      justify-self: start;
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      margin-top: var(--space-4);
    }
    .login-counter {
      margin-right: var(--space-2);
      color: var(--muted);
      font-size: var(--text-xs);
      font-variant-numeric: tabular-nums;
      letter-spacing: var(--tracking-label);
    }
    .login-arrow {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      color: var(--ink);
      cursor: pointer;
    }
    .login-arrow:hover { border-color: var(--primary); }
    .login-arrow--next { border-color: transparent; background: var(--primary); color: var(--on-primary); }
    @media (pointer: coarse) {
      .login-arrow { width: 44px; height: 44px; }
      .login-tab { min-height: 44px; }
      .login-link { min-height: var(--tap-min); }
    }

    /* Narrow screens: a short artwork strip on top, and the card stacks right under it. */
    @media (max-width: 900px) {
      .login-stage { width: min(30rem, 100%); }
      .login-art { grid-area: 1 / 1; justify-self: stretch; width: 100%; height: 10.5rem; border-radius: var(--radius-panel); }
      .login-card-wrap { grid-area: 2 / 1; justify-self: stretch; width: 100%; margin-top: calc(var(--space-6) * -1); padding-inline: var(--space-2); }
      .login-pager { grid-area: 3 / 1; justify-self: center; }
      .login-stage { grid-template-rows: auto auto auto; }
    }
    @media (max-width: 640px) {
      .login-card { padding: var(--space-5) var(--space-4); }
      .login-blob { filter: blur(44px); }
      .login-panel { min-height: 0; }
    }
  `,
})
export class LoginPage {
  protected readonly theme = inject(ThemeService);
  protected readonly prefs = inject(PreferencesService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly roles = LOGIN_ROLES;
  protected readonly role = signal<AccessRole>('admin');
  protected readonly perksOpen = signal(false);
  protected readonly productMark = environment.productMark;
  protected readonly counter = computed(() => roleCounter(this.role()));
  protected readonly rolePad = computed(() => String(roleIndex(this.role()) + 1).padStart(2, '0'));
  protected readonly copy = computed(() => {
    return {
      productName: t('productName'),
      lightMode: t('lightMode'),
      darkMode: t('darkMode'),
      language: t('language'),
      thai: t('thai'),
      english: t('english'),
      loginEyebrow: t('loginEyebrow'),
      loginTitle: t('loginTitle'),
      loginDemoNote: t('loginDemoNote'),
      roleLabel: t('roleLabel'),
      loginAction: t('loginAction'),
      perksShow: t('loginRolePerksShow'),
      perksHide: t('loginRolePerksHide'),
      rolePrev: t('loginRolePrev'),
      roleNext: t('loginRoleNext'),
    };
  });
  protected readonly views = computed<Record<AccessRole, RoleView>>(() => ({
    admin: {
      label: t('roleAdmin'),
      title: t('loginRoleAdminTitle'),
      lead: t('loginRoleAdminLead'),
      perks: t('loginRoleAdminPerks'),
    },
    lead: {
      label: t('roleLead'),
      title: t('loginRoleLeadTitle'),
      lead: t('loginRoleLeadLead'),
      perks: t('loginRoleLeadPerks'),
    },
    member: {
      label: t('roleMember'),
      title: t('loginRoleMemberTitle'),
      lead: t('loginRoleMemberLead'),
      perks: t('loginRoleMemberPerks'),
    },
  }));
  protected readonly current = computed(() => this.views()[this.role()]);

  protected setRole(role: AccessRole): void {
    if (role === this.role()) return;
    this.role.set(role);
    this.perksOpen.set(false);
  }

  protected step(delta: 1 | -1): void {
    this.setRole(stepRole(this.role(), delta));
  }

  /** Arrow, Home and End move between the tabs and keep focus on the active one. */
  protected onTabKey(event: KeyboardEvent): void {
    const next = roleForKey(event.key, this.role());
    if (!next) return;
    event.preventDefault();
    this.setRole(next);
    this.host.nativeElement.querySelector<HTMLElement>(`#login-tab-${next}`)?.focus();
  }

  protected enter(event: Event): void {
    event.preventDefault();
    this.session.signInDemo(this.role());
    const returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
    void this.router.navigateByUrl(returnUrl);
  }
}
