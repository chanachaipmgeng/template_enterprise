import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, MotionWrapperComponent],
  template: `
    <app-motion-wrapper variant="fade-up">
      <div class="error ui-panel" role="alert">
        <span class="error__icon e-icons e-circle-info" aria-hidden="true"></span>
        <strong>{{ title() || copy().title }}</strong>
        @if (description()) {
          <p class="fine">{{ description() }}</p>
        }
        <app-sf-button [content]="copy().retry" variant="outline" [stateMotion]="true" (clicked)="retry.emit()" />
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2, var(--space-2));
      --panel-pad: var(--space-8) var(--space-5);
      text-align: center;
      color: var(--muted);
      border-color: color-mix(in srgb, var(--bad) 40%, var(--border-glass));
      background:
        linear-gradient(color-mix(in srgb, var(--bad) 8%, transparent), color-mix(in srgb, var(--bad) 8%, transparent)),
        var(--card);
    }
    .error__icon {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-md);
      background: color-mix(in srgb, var(--bad) 16%, transparent);
      color: var(--bad);
      font-size: var(--text-lg);
    }
    .error strong { color: var(--ink); font-size: var(--text-lg, 16px); }
    .error p { margin: 0; max-width: 36ch; }
  `,
})
export class ErrorStateComponent {
  readonly title = input('');
  readonly description = input('');
  readonly retry = output<void>();
  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('errorTitle'), retry: t('retry') };
  });
}
