import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { t } from '../../core/i18n';
import { AccessRole, DEMO_ACCOUNTS, SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EcosystemHubComponent } from '../../shared/ui/ecosystem-hub/ecosystem-hub';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EcosystemHubComponent, MotionWrapperComponent, SfButtonComponent, FormFieldComponent],
  template: `
    <div class="login-cosmos">
      <app-sf-button
        class="theme-toggle"
        variant="outline"
        [content]="theme.isDark() ? 'โหมดสว่าง' : 'โหมดมืด'"
        [stateMotion]="true"
        (clicked)="theme.toggleTheme()"
      />
      <div class="login-layout">
        <app-ecosystem-hub mode="showcase" [centerBrand]="productName" />
        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card" (submit)="enter($event)">
            <p class="fine">เทมเพลตองค์กร</p>
            <h1>{{ title }}</h1>
            <p class="fine">{{ lead }}</p>
            <app-form-field [label]="roleLabel" controlId="login-role">
              <div class="role-list" role="radiogroup" [attr.aria-label]="roleLabel">
                @for (account of accounts; track account.role) {
                  <button
                    type="button"
                    class="role-option"
                    role="radio"
                    [attr.aria-checked]="role() === account.role"
                    [class.is-active]="role() === account.role"
                    (click)="role.set(account.role)"
                  >
                    <strong>{{ account.label }}</strong>
                    <span>{{ account.name }}</span>
                  </button>
                }
              </div>
            </app-form-field>
            <app-sf-button [content]="action" variant="primary" [stateMotion]="true" (clicked)="enter($event)" />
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
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      padding: 10px 12px;
      border-radius: var(--radius-sm, 10px);
      border: 1px solid var(--line);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      text-align: left;
    }
    .role-option span { color: var(--muted); font-size: 12px; }
    .role-option.is-active {
      border-color: var(--primary);
      background: color-mix(in srgb, var(--primary) 10%, transparent);
    }
  `,
})
export class LoginPage {
  protected readonly theme = inject(ThemeService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  protected readonly accounts = DEMO_ACCOUNTS;
  protected readonly role = signal<AccessRole>('admin');
  protected readonly title = t('loginTitle');
  protected readonly lead = t('loginLead');
  protected readonly action = t('loginAction');
  protected readonly roleLabel = t('roleLabel');
  protected readonly productName = environment.productName;

  protected enter(event: Event): void {
    event.preventDefault();
    this.session.signInDemo(this.role());
    void this.router.navigateByUrl('/home');
  }
}
