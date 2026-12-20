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
      <div class="status" aria-busy="true" aria-live="polite">
        <span class="visually-hidden">{{ copy().loading }}</span>
        <app-loading-skeleton [variant]="skeleton()" [count]="skeletonCount()" />
      </div>
    } @else if (error()) {
      <app-error-state [title]="errorTitle() || copy().errorTitle" [description]="error()" (retry)="retry.emit()" />
    } @else if (empty()) {
      <app-empty-state [title]="emptyTitle() || copy().emptyTitle" [description]="emptyDescription()" [actionLabel]="emptyAction()" (action)="emptyActionClick.emit()" />
    } @else {
      <ng-content />
    }
  `,
  styles: `
    .status { padding: 8px 0; }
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
