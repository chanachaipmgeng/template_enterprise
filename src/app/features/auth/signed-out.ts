import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { StatusScreenComponent } from '../../shared/ui/status-screen/status-screen';

export const SIGNED_OUT_SECONDS = 5;

@Component({
  selector: 'app-signed-out-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusScreenComponent, RouterLink],
  template: `
    <app-status-screen [title]="copy().title" [lead]="copy().lead">
      <div class="so-count mt-1 flex items-center gap-3 text-muted" role="status" aria-live="polite">
        <svg class="so-ring" viewBox="0 0 44 44" aria-hidden="true">
          <circle class="so-ring__track" cx="22" cy="22" r="18" />
          <circle
            class="so-ring__bar"
            cx="22"
            cy="22"
            r="18"
            [style.stroke-dashoffset]="dashOffset()"
          />
        </svg>
        <span class="so-count__text">
          {{ copy().redirectPre }} <strong>{{ remaining() }}</strong> {{ copy().redirectPost }}
        </span>
      </div>
      <span foot>
        {{ copy().goTo }}
        <a class="so-link" routerLink="/login">{{ copy().signIn }}</a>
      </span>
    </app-status-screen>
  `,
  styles: `
    .so-count strong { color: var(--ink); font-variant-numeric: tabular-nums; }
    .so-ring { width: 44px; height: 44px; flex: none; transform: rotate(-90deg); }
    .so-ring circle { fill: none; stroke-width: 4; }
    .so-ring__track { stroke: color-mix(in oklab, var(--primary) 18%, transparent); }
    .so-ring__bar {
      stroke: var(--primary-bright);
      stroke-linecap: round;
      stroke-dasharray: 113.1;
      transition: stroke-dashoffset 1s linear;
    }
    .so-link { color: var(--primary-bright); font-weight: 700; text-decoration: none; }
    .so-link:hover, .so-link:focus-visible { text-decoration: underline; }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .so-ring__bar { transition: none; }
    }
    :host-context(html[data-motion='reduce']) .so-ring__bar { transition: none; }
  `,
})
export class SignedOutPage {
  private readonly router = inject(Router);
  protected readonly remaining = signal(SIGNED_OUT_SECONDS);
  protected readonly dashOffset = computed(() => 113.1 * (1 - this.remaining() / SIGNED_OUT_SECONDS));
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('signedOutTitle'),
      lead: t('signedOutLead'),
      redirectPre: t('signedOutRedirectPre'),
      redirectPost: t('signedOutRedirectPost'),
      goTo: t('signedOutGoTo'),
      signIn: t('signInLink'),
    };
  });

  constructor() {
    const timer = setInterval(() => {
      const next = this.remaining() - 1;
      this.remaining.set(Math.max(next, 0));
      if (next <= 0) {
        clearInterval(timer);
        void this.router.navigateByUrl('/login');
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
