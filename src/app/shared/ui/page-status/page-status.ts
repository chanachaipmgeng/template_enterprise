import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { ErrorStateComponent } from '../error-state/error-state';
import { LoadingSkeletonComponent, LoadingSkeletonVariant } from '../loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-page-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LoadingSkeletonComponent, EmptyStateComponent, ErrorStateComponent],
  template: `
    @if (loading()) {
      <div class="status" aria-busy="true" aria-live="polite" animate.leave="page-status__leave">
        <span class="visually-hidden">{{ copy().loading }}</span>
        <app-loading-skeleton [variant]="skeleton()" [count]="skeletonCount()" />
      </div>
    } @else if (error()) {
      <app-error-state [title]="errorTitle() || copy().errorTitle" [description]="error()" (retry)="retry.emit()" />
    } @else if (empty()) {
      <app-empty-state [title]="emptyTitle() || copy().emptyTitle" [description]="emptyDescription()" [actionLabel]="emptyAction()" (action)="emptyActionClick.emit()" />
    } @else {
      <div class="page-status__fade"><ng-content /></div>
    }
  `,
  styles: `
    /* The skeleton leaves out of flow while the content fades in, so the swap never stacks or pushes the layout. */
    :host { display: block; position: relative; min-width: 0; }
    .status { padding: var(--space-2) 0; }
    .page-status__leave {
      position: absolute;
      inset: 0 0 auto 0;
      pointer-events: none;
      animation: pageStatusOut var(--dur-fast, 180ms) var(--ease-nordic, ease) both;
    }
    .page-status__fade { min-width: 0; animation: pageStatusIn var(--dur-base, 260ms) var(--ease-nordic, ease) backwards; }
    @keyframes pageStatusOut { to { opacity: 0; } }
    @keyframes pageStatusIn { from { opacity: 0; } to { opacity: 1; } }
    :host-context(html[data-motion='reduce']) .page-status__leave,
    :host-context(html[data-motion='reduce']) .page-status__fade { animation: none; }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .page-status__leave,
      :host-context(html:not([data-motion='full'])) .page-status__fade { animation: none; }
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `,
})
export class PageStatusComponent {
  readonly loading = input(false);
  readonly error = input('');
  readonly empty = input(false);
  readonly errorTitle = input('');
  readonly emptyTitle = input('');
  readonly emptyDescription = input('');
  readonly emptyAction = input('');
  readonly skeleton = input<LoadingSkeletonVariant>('line');
  readonly skeletonCount = input(4);
  readonly retry = output<void>();
  readonly emptyActionClick = output<void>();
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      loading: t('loading'),
      errorTitle: t('errorTitle'),
      emptyTitle: t('emptyTitle'),
    };
  });
}
