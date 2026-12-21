import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { PreferencesService } from '../../core/preferences';
import { safeReturnUrl } from '../../core/return-url';
import { AccessRole, SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent, SfButtonComponent],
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
        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card ui-glass-card" aria-labelledby="login-title" (submit)="enter($event)">
            <div class="login-brand">
              <span class="ui-brand-mark ui-pop" aria-hidden="true">{{ productMark }}</span>
              <span class="login-brand__text">
                <strong>{{ copy().productName }}</strong>
                <span class="login-kicker">{{ copy().loginEyebrow }}</span>
              </span>
            </div>

            <div class="login-heading">
              <h1 id="login-title">{{ copy().loginTitle }}</h1>
              <p class="fine">{{ copy().loginLead }}</p>
            </div>

            <fieldset class="role-fieldset">
              <legend>{{ copy().roleLabel }}</legend>
              <div class="role-list">
                @for (account of accounts(); track account.role; let i = $index) {
                  <label
                    class="role-option ui-motion ui-lift ui-rise"
                    [class.is-active]="role() === account.role"
                    [style.--i]="i + 2"
                  >
                    <input
                      class="visually-hidden"
                      type="radio"
                      name="role"
                      [value]="account.role"
                      [checked]="role() === account.role"
                      (change)="role.set(account.role)"
                    />
                    <span class="role-option__mark" aria-hidden="true">{{ account.mark }}</span>
                    <span class="role-option__copy">
                      <strong>{{ account.label }}</strong>
                      <span>{{ account.name }}</span>
                    </span>
                    <span class="role-option__state" aria-hidden="true">
                      @if (role() === account.role) {
                        <span class="role-option__check ui-pop e-icons e-check"></span>
                      }
                    </span>
                  </label>
                }
              </div>
            </fieldset>

            <div class="login-submit ui-rise" [style.--i]="5">
              <app-sf-button
                [content]="copy().loginAction"
                variant="primary"
                [stateMotion]="true"
                (clicked)="enter($event)"
              />
            </div>
            <p class="fine login-note">{{ copy().loginDemoNote }}</p>
          </form>
        </app-motion-wrapper>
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
    .login-backdrop { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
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
    .login-stage {
      display: grid;
      place-items: center;
      align-content: center;
      width: min(26.5rem, 100%);
      margin-inline: auto;
      padding-bottom: var(--space-4);
    }
    .login-stage app-motion-wrapper { width: 100%; }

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
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .login-heading { display: grid; gap: var(--space-1); }
    h1 { margin: 0; font-size: 1.6rem; letter-spacing: -0.03em; line-height: 1.2; }
    .login-heading .fine { margin: 0; }

    .role-fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
    .role-fieldset legend {
      margin: 0 0 var(--space-2);
      padding: 0;
      font-size: var(--text-sm);
      font-weight: 700;
    }
    .role-list { display: grid; gap: var(--space-2); }
    .role-option {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr) 24px;
      align-items: center;
      gap: var(--space-2-5);
      min-height: 56px;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-nested);
      border: 1px solid var(--border-glass);
      background: color-mix(in oklab, var(--surface) 60%, transparent);
      color: inherit;
      cursor: pointer;
    }
    .role-option:has(input:focus-visible) {
      outline: 2px solid var(--primary-bright);
      outline-offset: 2px;
    }
    .role-option:hover { border-color: color-mix(in oklab, var(--primary) 45%, var(--border-glass)); }
    .role-option.is-active {
      border-color: var(--primary);
      background: color-mix(in oklab, var(--primary) 12%, transparent);
      box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 18%, transparent);
    }
    .role-option__mark {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-sm);
      background: color-mix(in oklab, var(--primary) 16%, transparent);
      color: var(--primary-bright, var(--primary));
      font-weight: 700;
    }
    .role-option__copy { display: flex; flex-direction: column; gap: var(--space-0-5); min-width: 0; }
    .role-option__copy strong { color: var(--ink); font-size: var(--text-md); }
    .role-option__copy span { color: var(--muted); font-size: var(--text-sm); }
    .role-option__state { display: grid; place-items: center; width: 24px; height: 24px; }
    .role-option__check {
      display: grid;
      place-items: center;
      width: 22px;
      height: 22px;
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-size: 11px;
    }

    .login-submit app-sf-button { display: block; }
    .login-submit ::ng-deep .e-btn {
      width: 100%;
      min-height: 46px;
      border-radius: var(--radius-pill);
      font-weight: 700;
    }
    .login-note { margin: 0; text-align: center; }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    @media (pointer: coarse) {
      .role-option { min-height: 52px; }
    }
    @media (max-width: 30rem) {
      .login-card { padding: var(--space-5) var(--space-4); }
      .login-blob { filter: blur(44px); }
    }
  `,
})
export class LoginPage {
  protected readonly theme = inject(ThemeService);
  protected readonly prefs = inject(PreferencesService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly role = signal<AccessRole>('admin');
  protected readonly productMark = environment.productMark;
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      productName: t('productName'),
      lightMode: t('lightMode'),
      darkMode: t('darkMode'),
      language: t('language'),
      thai: t('thai'),
      english: t('english'),
      loginEyebrow: t('loginEyebrow'),
      loginTitle: t('loginTitle'),
      loginLead: t('loginLead'),
      loginDemoNote: t('loginDemoNote'),
      roleLabel: t('roleLabel'),
      loginAction: t('loginAction'),
    };
  });
  protected readonly accounts = computed(() => {
    localeSignal();
    return [
      { role: 'admin' as const, mark: t('roleAdmin').slice(0, 1), label: t('roleAdmin'), name: t('roleAdminName') },
      { role: 'lead' as const, mark: t('roleLead').slice(0, 1), label: t('roleLead'), name: t('roleLeadName') },
      { role: 'member' as const, mark: t('roleMember').slice(0, 1), label: t('roleMember'), name: t('roleMemberName') },
    ];
  });

  protected enter(event: Event): void {
    event.preventDefault();
    this.session.signInDemo(this.role());
    const returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
    void this.router.navigateByUrl(returnUrl);
  }
}
