import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';

export type LoadingSkeletonVariant = 'line' | 'card' | 'table';

@Component({
  selector: 'app-loading-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper variant="fade-up" [loading]="true">
    <div class="skel" [attr.data-variant]="variant()" aria-hidden="true">
      @for (row of rows(); track row) {
        <span class="skel__bar"></span>
      }
    </div>
    </app-motion-wrapper>
  `,
  styles: `
    .skel { display: flex; flex-direction: column; gap: 8px; }
    .skel__bar {
      display: block;
      height: 12px;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--surface-track), var(--border-glass), var(--surface-track));
      background-size: 200% 100%;
      animation: skelShine 1.4s linear infinite;
    }
    .skel[data-variant='card'] .skel__bar { height: 72px; border-radius: var(--radius-nested); }
    .skel[data-variant='table'] .skel__bar { height: 18px; }
    @keyframes skelShine {
      from { background-position: 100% 0; }
      to { background-position: -100% 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .skel__bar { animation: none; }
    }
  `,
})
export class LoadingSkeletonComponent {
  readonly variant = input<LoadingSkeletonVariant>('line');
  readonly count = input(3);

  protected rows(): number[] {
    return Array.from({ length: Math.max(1, this.count()) }, (_, i) => i);
  }
}
