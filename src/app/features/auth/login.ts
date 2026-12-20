import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { PreferencesService } from '../../core/preferences';
import { safeReturnUrl } from '../../core/return-url';
import { AccessRole, SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { StaggerDirective } from '../../shared/motion/stagger.directive';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EcosystemHubComponent, type EcosystemHubNode } from '../../shared/ui/ecosystem-hub/ecosystem-hub';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EcosystemHubComponent, MotionWrapperComponent, SfButtonComponent, StaggerDirective],
  template: `
    <div class="login-shell">
      <header class="login-bar">
        <div class="login-brand">
          <span class="login-brand__mark" aria-hidden="true">{{ productMark }}</span>
          <span>
            <strong>{{ copy().productName }}</strong>
            <span class="fine">{{ copy().loginEyebrow }}</span>
          </span>
        </div>
        <div class="login-tools">
          <div class="login-lang" role="group" [attr.aria-label]="copy().language">
            <button
              type="button"
              class="login-chip"
              [class.is-active]="prefs.locale() === 'th'"
              [attr.aria-pressed]="prefs.locale() === 'th'"
              (click)="prefs.setLocale('th')"
            >
              {{ copy().thai }}
            </button>
            <button
              type="button"
              class="login-chip"
              [class.is-active]="prefs.locale() === 'en'"
              [attr.aria-pressed]="prefs.locale() === 'en'"
              (click)="prefs.setLocale('en')"
            >
              {{ copy().english }}
            </button>
          </div>
          <button type="button" class="login-chip" (click)="theme.toggleTheme()">
            {{ theme.isDark() ? copy().lightMode : copy().darkMode }}
          </button>
        </div>
      </header>

      <main class="login-stage">
        <section class="login-hero" aria-labelledby="login-brand-title">
          <p class="login-kicker">{{ copy().loginEyebrow }}</p>
          <h1 id="login-brand-title">{{ copy().loginBrandTitle }}</h1>
          <p class="login-hero__lead">{{ copy().loginBrandLead }}</p>
          <app-ecosystem-hub
            mode="showcase"
            [centerBrand]="copy().productName"
            [centerLabel]="copy().loginHubCenter"
            [nodes]="hubNodes()"
            [showHeader]="false"
          />
        </section>

        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card" aria-labelledby="login-title" (submit)="enter($event)">
            <p class="login-kicker">{{ copy().loginEyebrow }}</p>
            <h2 id="login-title">{{ copy().loginTitle }}</h2>
            <p class="fine">{{ copy().loginLead }}</p>

            <fieldset class="role-fieldset">
              <legend>{{ copy().roleLabel }}</legend>
              <div class="role-list" appStagger>
                @for (account of accounts(); track account.role) {
                  <label class="role-option" [class.is-active]="role() === account.role">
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
                      <span class="fine">{{ account.hint }}</span>
                    </span>
                    <span class="role-option__state">
                      {{ role() === account.role ? copy().loginSelected : '' }}
                    </span>
                  </label>
                }
              </div>
            </fieldset>

            <div class="login-submit">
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
      container: login / inline-size;
      min-height: 100dvh;
      display: grid;
      grid-template-rows: auto 1fr;
      padding:
        max(16px, env(safe-area-inset-top, 0px))
        max(16px, env(safe-area-inset-right, 0px))
        max(20px, env(safe-area-inset-bottom, 0px))
        max(16px, env(safe-area-inset-left, 0px));
    }
    .login-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }
    .login-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .login-brand strong { display: block; font-size: 15px; }
    .login-brand__mark {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-md);
      background: linear-gradient(145deg, var(--primary), var(--ai-accent));
      color: #fff;
      font-weight: 700;
      box-shadow: 0 10px 24px -12px color-mix(in oklab, var(--primary) 70%, transparent);
    }
    .login-tools { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .login-lang { display: flex; gap: 6px; }
    .login-chip {
      min-height: 40px;
      padding: 8px 12px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-glass);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      color: var(--ink);
      font: inherit;
      cursor: pointer;
    }
    .login-chip.is-active,
    .login-chip:hover,
    .login-chip:focus-visible {
      border-color: color-mix(in oklab, var(--primary) 55%, var(--border-glass));
      background: color-mix(in oklab, var(--primary) 14%, transparent);
    }
    .login-chip:focus-visible,
    .role-option:has(input:focus-visible) {
      outline: 2px solid var(--primary-bright);
      outline-offset: 2px;
    }
    .login-stage {
      display: grid;
      gap: 20px;
      align-items: center;
      width: min(1120px, 100%);
      margin-inline: auto;
    }
    .login-hero { display: grid; gap: 10px; min-width: 0; }
    .login-kicker {
      margin: 0;
      color: var(--primary-bright);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h1, h2 { margin: 0; letter-spacing: -0.03em; line-height: 1.2; }
    h1 { font-size: clamp(1.7rem, 3vw, 2.6rem); max-width: 16ch; }
    h2 { font-size: 1.7rem; margin-bottom: 6px; }
    .login-hero__lead { margin: 0 0 8px; color: var(--muted); max-width: 42ch; line-height: 1.55; }
    .login-card { display: flex; flex-direction: column; gap: 12px; }
    .role-fieldset { margin: 8px 0 0; padding: 0; border: 0; }
    .role-fieldset legend {
      margin: 0 0 8px;
      padding: 0;
      font-size: 13px;
      font-weight: 700;
    }
    .role-list { display: grid; gap: 8px; }
    .role-option {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr) auto;
      align-items: center;
      gap: 10px;
      min-height: 64px;
      padding: 10px 12px;
      border-radius: var(--radius-nested);
      border: 1px solid var(--border-glass);
      background: color-mix(in oklab, var(--surface) 72%, transparent);
      color: inherit;
      cursor: pointer;
      transition:
        border-color 180ms var(--ease-nordic, ease),
        background-color 180ms var(--ease-nordic, ease),
        box-shadow 180ms var(--ease-nordic, ease);
    }
    .role-option:hover {
      border-color: color-mix(in oklab, var(--primary) 45%, var(--border-glass));
      box-shadow: var(--shadow-card);
    }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .role-option {
        transition:
          border-color 180ms var(--ease-nordic, ease),
          background-color 180ms var(--ease-nordic, ease),
          box-shadow 180ms var(--ease-nordic, ease),
          transform 180ms var(--ease-nordic, ease);
      }
      :host-context(html:not([data-motion='reduce'])) .role-option:hover { transform: translateY(-1px); }
    }
    :host-context(html[data-motion='full']) .role-option:hover { transform: translateY(-1px); }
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
    .role-option__copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .role-option__copy span { color: var(--muted); font-size: 12px; }
    .role-option__copy strong { color: var(--ink); font-size: 14px; }
    .role-option__state {
      color: var(--primary-bright);
      font-size: 12px;
      font-weight: 700;
      min-width: 4.5rem;
      text-align: end;
    }
    .role-option.is-active {
      border-color: var(--primary);
      background: color-mix(in oklab, var(--primary) 12%, transparent);
      box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 18%, transparent);
    }
    .login-submit { margin-top: 4px; }
    .login-note { margin-top: 2px; }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    @container login (inline-size > 56rem) {
      .login-stage {
        grid-template-columns: minmax(0, 1.15fr) minmax(22rem, 26.5rem);
        gap: 36px;
      }
    }
    @container login (inline-size < 40rem) {
      .login-hero app-ecosystem-hub { display: none; }
      h1 { max-width: none; }
    }
    @media (pointer: coarse) {
      .login-chip, .role-option { min-height: 48px; }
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
      loginBrandTitle: t('loginBrandTitle'),
      loginBrandLead: t('loginBrandLead'),
      loginDemoNote: t('loginDemoNote'),
      loginSelected: t('loginSelected'),
      loginHubCenter: t('loginHubCenter'),
      roleLabel: t('roleLabel'),
      loginAction: t('loginAction'),
    };
  });
  protected readonly hubNodes = computed<readonly EcosystemHubNode[]>(() => {
    localeSignal();
    return [
      { id: 'inbox', label: t('loginNodeInbox'), sublabel: t('loginNodeInboxLead'), tone: 'primary', side: 'left' },
      { id: 'files', label: t('loginNodeFiles'), sublabel: t('loginNodeFilesLead'), tone: 'coral', side: 'left' },
      { id: 'people', label: t('loginNodePeople'), sublabel: t('loginNodePeopleLead'), tone: 'violet', side: 'right' },
      { id: 'report', label: t('loginNodeReport'), sublabel: t('loginNodeReportLead'), tone: 'cyan', side: 'right' },
    ];
  });
  protected readonly accounts = computed(() => {
    localeSignal();
    return [
      { role: 'admin' as const, mark: t('roleAdmin').slice(0, 1), label: t('roleAdmin'), name: t('roleAdminName'), hint: t('roleAdminHint') },
      { role: 'lead' as const, mark: t('roleLead').slice(0, 1), label: t('roleLead'), name: t('roleLeadName'), hint: t('roleLeadHint') },
      { role: 'member' as const, mark: t('roleMember').slice(0, 1), label: t('roleMember'), name: t('roleMemberName'), hint: t('roleMemberHint') },
    ];
  });

  protected enter(event: Event): void {
    event.preventDefault();
    this.session.signInDemo(this.role());
    const returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
    void this.router.navigateByUrl(returnUrl);
  }
}
