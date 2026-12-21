import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { localeSignal, t } from '../../core/i18n';
import { safeReturnUrl } from '../../core/return-url';
import { SessionService } from '../../core/session';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { StatusScreenComponent } from '../../shared/ui/status-screen/status-screen';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-locked-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusScreenComponent, FormFieldComponent, SfTextboxComponent, SfButtonComponent],
  template: `
    <app-status-screen [title]="copy().title" [lead]="copy().lead">
      <p class="ui-pill">{{ user()?.name }}</p>
      <form class="ui-stack lk-form" novalidate (submit)="onSubmit($event)">
        <app-form-field
          [label]="copy().emailLabel"
          [hint]="copy().emailHint"
          [error]="error()"
          [required]="true"
          controlId="unlock-email"
        >
          <app-sf-textbox
            type="email"
            prependIcon="e-icons e-lock"
            [value]="email()"
            [placeholder]="copy().emailPlaceholder"
            (valueChange)="onEmail($event)"
            (blur)="touched.set(true)"
          />
        </app-form-field>
        <app-sf-button
          class="lk-submit"
          [content]="copy().action"
          variant="primary"
          [stateMotion]="true"
          (clicked)="submit()"
        />
      </form>
      <span foot>{{ copy().back }} <button type="button" class="lk-link" (click)="returnToSignIn()">{{ copy().signIn }}</button></span>
    </app-status-screen>
  `,
  styles: `
    .lk-form { --ui-gap: var(--space-3); margin-top: var(--space-1); }
    .lk-submit { display: block; }
    .lk-submit ::ng-deep .e-btn { width: 100%; }
    .lk-link {
      border: 0;
      background: none;
      padding: 0;
      cursor: pointer;
      font: inherit;
      font-weight: 700;
      color: var(--primary-bright);
    }
    .lk-link:hover, .lk-link:focus-visible { text-decoration: underline; }
  `,
})
export class LockedPage {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly user = this.session.user;
  protected readonly email = signal('');
  protected readonly touched = signal(false);
  protected readonly mismatch = signal(false);
  private readonly returnUrl = toSignal(
    this.route.queryParamMap.pipe(map((q) => safeReturnUrl(q.get('returnUrl')))),
    { initialValue: '/home' },
  );

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('unlockTitle'),
      lead: t('unlockLead'),
      emailLabel: t('unlockEmailLabel'),
      emailPlaceholder: t('unlockEmailPlaceholder'),
      emailHint: `${t('unlockEmailHint')} ${this.user()?.email ?? ''}`.trim(),
      action: t('unlockAction'),
      back: t('unlockReturn'),
      signIn: t('signInLink'),
      required: t('unlockEmailRequired'),
      invalid: t('unlockEmailInvalid'),
      wrong: t('unlockEmailMismatch'),
    };
  });

  protected readonly error = computed(() => {
    if (!this.touched()) return '';
    const value = this.email().trim();
    if (!value) return this.copy().required;
    if (!EMAIL_PATTERN.test(value)) return this.copy().invalid;
    return this.mismatch() ? this.copy().wrong : '';
  });

  protected onEmail(value: string): void {
    this.email.set(value);
    this.mismatch.set(false);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  protected submit(): void {
    this.touched.set(true);
    const value = this.email().trim();
    if (!value || !EMAIL_PATTERN.test(value)) return;
    if (this.session.unlock(value)) {
      void this.router.navigateByUrl(this.returnUrl());
      return;
    }
    this.mismatch.set(true);
  }

  protected returnToSignIn(): void {
    this.session.signOut();
    void this.router.navigateByUrl('/login');
  }
}
