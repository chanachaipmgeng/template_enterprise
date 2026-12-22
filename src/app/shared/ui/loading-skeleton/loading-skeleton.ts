import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfSkeletonComponent, SfSkeletonShape } from '../../sf/sf-skeleton/sf-skeleton';

export type LoadingSkeletonVariant = 'line' | 'card' | 'table';

@Component({
  selector: 'app-loading-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSkeletonComponent],
  template: `
    <div class="skel" aria-busy="true" aria-live="polite">
      <span class="ui-visually-hidden">{{ loadingLabel() }}</span>
      @for (row of rows(); track row) {
        <app-sf-skeleton [shape]="shape()" [height]="barHeight()" width="100%" motion="none" />
      }
    </div>
  `,
  styles: `
    .skel { display: flex; flex-direction: column; gap: var(--space-2); }
  `,
})
export class LoadingSkeletonComponent {
  readonly variant = input<LoadingSkeletonVariant>('line');
  readonly count = input(3);

  protected readonly loadingLabel = computed(() => (localeSignal(), t('loading')));

  protected readonly shape = computed<SfSkeletonShape>(() => (this.variant() === 'card' ? 'Rectangle' : 'Text'));
  protected readonly barHeight = computed(() => {
    if (this.variant() === 'card') return '72px';
    if (this.variant() === 'table') return '18px';
    return '14px';
  });

  protected rows(): number[] {
    return Array.from({ length: Math.max(1, this.count()) }, (_, i) => i);
  }
}
