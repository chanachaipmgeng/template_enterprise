import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, MotionWrapperComponent],
  template: `
    <app-motion-wrapper variant="fade-up">
      <div class="empty" role="status">
        <span class="empty__icon" [class]="iconClass()" aria-hidden="true"></span>
        <strong>{{ title() || copy().title }}</strong>
        @if (description()) {
          <p class="fine">{{ description() }}</p>
        }
        @if (actionLabel()) {
          <app-sf-button [content]="actionLabel()" variant="primary" [stateMotion]="true" (clicked)="action.emit()" />
        }
        <ng-content />
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2, var(--space-2));
      padding: var(--space-8) var(--space-5);
      text-align: center;
      color: var(--muted);
      border: 1px dashed var(--line);
      border-radius: var(--radius-panel, 24px);
      background: color-mix(in srgb, var(--surface) 72%, transparent);
      box-shadow: var(--shadow-card);
    }
    .empty__icon {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-md);
      background: color-mix(in srgb, var(--primary) 14%, transparent);
      color: var(--primary-bright, var(--primary));
      font-size: 18px;
    }
    .empty strong { color: var(--ink); font-size: var(--text-lg, 16px); }
    .empty p { margin: 0; max-width: 36ch; }
  `,
})
export class EmptyStateComponent {
  readonly title = input('');
  readonly description = input('');
  readonly actionLabel = input('');
  readonly iconCss = input('e-folder');
  readonly action = output<void>();
  protected readonly iconClass = computed(() => `empty__icon e-icons ${this.iconCss()}`);
  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('emptyTitle') };
  });
}
