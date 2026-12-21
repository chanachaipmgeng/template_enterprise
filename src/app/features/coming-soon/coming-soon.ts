import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { localeSignal, t } from '../../core/i18n';
import { ShellNotice } from '../../core/shell-notice';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { COMING_SOON_LAUNCH, countdownParts } from './countdown';
import { StatusScreenComponent } from '../../shared/ui/status-screen/status-screen';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-coming-soon-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusScreenComponent, FormFieldComponent, SfTextboxComponent, SfButtonComponent],
  template: `
    <app-status-screen
      [embedded]="true"
      defaultLayout="simple"
      [title]="copy().title"
      [lead]="copy().lead"
    >
      @if (feature()) {
        <p class="ui-pill">{{ feature() }}</p>
      }
      <div class="cs-clock" role="timer" [attr.aria-label]="copy().launch">
        @for (cell of cells(); track cell.key) {
          <div class="cs-cell">
            <strong>{{ cell.value }}</strong>
            <span>{{ cell.label }}</span>
          </div>
        }
      </div>
      <form class="ui-stack" novalidate (submit)="onSubmit($event)">
        <app-form-field [label]="copy().notifyLabel" [error]="error()" controlId="notify-email">
          <app-sf-textbox
            type="email"
            [value]="email()"
            placeholder="name@company.com"
            (valueChange)="email.set($event)"
            (blur)="touched.set(true)"
          />
        </app-form-field>
        <app-sf-button [content]="copy().notifyAction" variant="primary" [stateMotion]="true" (clicked)="submit()" />
      </form>
    </app-status-screen>
  `,
  styles: `
    .cs-clock { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2); margin: var(--space-0-5) 0 var(--space-1-5); }
    .cs-cell {
      display: grid;
      justify-items: center;
      gap: var(--space-0-5);
      padding: var(--space-2-5) var(--space-1);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-glass);
      background: color-mix(in oklab, var(--primary) 8%, var(--surface-glass));
    }
    .cs-cell strong { font-size: clamp(20px, 6cqi, 28px); font-variant-numeric: tabular-nums; }
    .cs-cell span { font-size: var(--text-sm); color: var(--muted); }
  `,
})
export class ComingSoonPage {
  private readonly notice = inject(ShellNotice);
  private readonly route = inject(ActivatedRoute);

  protected readonly now = signal(Date.now());
  protected readonly email = signal('');
  protected readonly touched = signal(false);
  protected readonly feature = toSignal(
    this.route.queryParamMap.pipe(map((q) => (q.get('feature') ?? '').trim().slice(0, 60))),
    { initialValue: '' },
  );

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('comingSoonTitle'),
      lead: t('comingSoonLead'),
      launch: t('comingSoonLaunch'),
      notifyLabel: t('comingSoonNotifyLabel'),
      notifyAction: t('comingSoonNotifyAction'),
      notified: t('comingSoonNotified'),
      required: t('unlockEmailRequired'),
      invalid: t('unlockEmailInvalid'),
      days: t('unitDays'),
      hours: t('unitHours'),
      minutes: t('unitMinutes'),
      seconds: t('unitSeconds'),
    };
  });

  protected readonly cells = computed(() => {
    const parts = countdownParts(COMING_SOON_LAUNCH, this.now());
    const copy = this.copy();
    return [
      { key: 'd', value: String(parts.days), label: copy.days },
      { key: 'h', value: String(parts.hours).padStart(2, '0'), label: copy.hours },
      { key: 'm', value: String(parts.minutes).padStart(2, '0'), label: copy.minutes },
      { key: 's', value: String(parts.seconds).padStart(2, '0'), label: copy.seconds },
    ];
  });

  protected readonly error = computed(() => {
    if (!this.touched()) return '';
    const value = this.email().trim();
    if (!value) return this.copy().required;
    return EMAIL_PATTERN.test(value) ? '' : this.copy().invalid;
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  protected submit(): void {
    this.touched.set(true);
    if (this.error() || !this.email().trim()) return;
    this.notice.success(this.copy().notified);
    this.email.set('');
    this.touched.set(false);
  }
}
