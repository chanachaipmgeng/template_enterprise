import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ShimmerEffect, SkeletonModel, SkeletonModule, SkeletonType } from '@syncfusion/ej2-angular-notifications';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfSkeletonShape = `${SkeletonType}`;
export type SfSkeletonShimmer = `${ShimmerEffect}`;

/**
 * One Syncfusion skeleton shape.
 * shared/ui/loading-skeleton stays a multi-row shell placeholder and does not compose this:
 * line, card, and table stacks keep the shell shimmer, and swapping them for ejs-skeleton would change that look.
 */
@Component({
  selector: 'app-sf-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-skeleton
        [shape]="view().shape"
        [width]="view().width"
        [height]="view().height"
        [shimmerEffect]="view().shimmer"
        [visible]="view().visible"
        [label]="view().label"
        [cssClass]="view().cssClass"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfSkeletonComponent {
  readonly shape = input<SfSkeletonShape>('Text');
  readonly width = input<string | number>('');
  readonly height = input<string | number>('');
  readonly shimmerEffect = input<SfSkeletonShimmer>('Wave');
  readonly visible = input(true);
  readonly label = input('');
  readonly cssClass = input('');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<SkeletonModel>>({});

  protected readonly view = computed(() => {
    const options = this.options();
    const shape = (options.shape as SfSkeletonShape | undefined) ?? this.shape();
    const width = options.width ?? (this.width() === '' ? defaultWidth(shape) : this.width());
    const height = options.height ?? (this.height() === '' ? defaultHeight(shape) : this.height());
    return {
      shape,
      width,
      height,
      shimmer: (options.shimmerEffect as SfSkeletonShimmer | undefined) ?? this.resolvedShimmer(),
      visible: options.visible ?? this.visible(),
      label: options.label ?? (this.label() || 'Loading...'),
      cssClass: options.cssClass ?? this.cssClass(),
    };
  });

  private resolvedShimmer(): SfSkeletonShimmer {
    const motion = this.motion();
    if (motion === false || motion === 'none') return 'None';
    if (typeof motion === 'object' && !!motion && (motion.disabled || motion.variant === 'none')) return 'None';
    return this.shimmerEffect();
  }
}

function defaultWidth(shape: SfSkeletonShape): string {
  return shape === 'Circle' || shape === 'Square' ? '48px' : '100%';
}

function defaultHeight(shape: SfSkeletonShape): string {
  if (shape === 'Text') return '14px';
  if (shape === 'Rectangle') return '72px';
  return '';
}
