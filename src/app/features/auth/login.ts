import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { safeReturnUrl } from '../../core/return-url';
import { AccessRole, SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { StaggerDirective } from '../../shared/motion/stagger.directive';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EcosystemHubComponent } from '../../shared/ui/ecosystem-hub/ecosystem-hub';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EcosystemHubComponent, MotionWrapperComponent, SfButtonComponent, FormFieldComponent, StaggerDirective],
  template: `
    <div class="login-cosmos">
      <app-sf-button
        class="theme-toggle"
        variant="outline"
        [content]="theme.isDark() ? copy().lightMode : copy().darkMode"
        [stateMotion]="true"
        (clicked)="theme.toggleTheme()"
      />
      <div class="login-layout">
        <app-ecosystem-hub mode="showcase" [centerBrand]="productName" />
        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card" (submit)="enter($event)">
            <p class="fine">{{ copy().loginEyebrow }}</p>
            <h1>{{ copy().loginTitle }}</h1>
            <p class="fine">{{ copy().loginLead }}</p>
            <app-form-field [label]="copy().roleLabel" controlId="login-role">
              <div class="role-list" role="radiogroup" [attr.aria-label]="copy().roleLabel" appStagger>
                @for (account of accounts(); track account.role) {
                  <button
                    type="button"
                    class="role-option"
                    role="radio"
                    [attr.aria-checked]="role() === account.role"
                    [class.is-active]="role() === account.role"
                    (click)="role.set(account.role)"
                  >
                    <span class="role-option__mark" aria-hidden="true">{{ account.mark }}</span>
                    <span class="role-option__copy">
                      <strong>{{ account.label }}</strong>
                      <span>{{ account.name }}</span>
                      <span class="fine">{{ account.hint }}</span>
                    </span>
                  </button>
                }
              </div>
            </app-form-field>
            <app-sf-button [content]="copy().loginAction" variant="primary" [stateMotion]="true" (clicked)="enter($event)" />
          </form>
        </app-motion-wrapper>
      </div>
    </div>
  `,
  styles: `
    .theme-toggle { position: absolute; top: 16px; right: 16px; }
    .login-layout { width: min(980px, 100%); display: grid; gap: 20px; }
    h1 { margin: 4px 0 8px; }
    .login-card { display: flex; flex-direction: column; gap: 10px; }
    .login-card app-sf-button { align-self: flex-start; margin-top: 8px; }
    .role-list { display: grid; gap: 8px; }
    .role-option {
      display: grid;
      grid-template-columns: 36px 1fr;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-sm, 10px);
      border: 1px solid var(--line);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      text-align: left;
      transition: border-color 180ms var(--ease-nordic, ease), background-color 180ms var(--ease-nordic, ease), box-shadow 180ms var(--ease-nordic, ease), transform 180ms var(--ease-nordic, ease);
    }
    .role-option:hover,
    .role-option:focus-visible {
      border-color: color-mix(in srgb, var(--primary) 45%, var(--line));
    }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .role-option:hover {
        transform: translateY(-1px);
      }
    }
    :host-context(html[data-motion='full']) .role-option:hover {
      transform: translateY(-1px);
    }
    .role-option__mark {
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: color-mix(in srgb, var(--primary) 16%, transparent);
      color: var(--primary-bright, var(--primary));
      font-weight: 700;
    }
    .role-option__copy { display: flex; flex-direction: column; gap: 2px; }
    .role-option span { color: var(--muted); font-size: 12px; }
    .role-option strong { color: var(--ink); font-size: 14px; }
    .role-option.is-active {
      border-color: var(--primary);
      background: color-mix(in srgb, var(--primary) 10%, transparent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent);
    }
  `,
})
export class LoginPage {
  protected readonly theme = inject(ThemeService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly role = signal<AccessRole>('admin');
  protected readonly productName = environment.productName;
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      lightMode: t('lightMode'),
      darkMode: t('darkMode'),
      loginEyebrow: t('loginEyebrow'),
      loginTitle: t('loginTitle'),
      loginLead: t('loginLead'),
      roleLabel: t('roleLabel'),
      loginAction: t('loginAction'),
    };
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
