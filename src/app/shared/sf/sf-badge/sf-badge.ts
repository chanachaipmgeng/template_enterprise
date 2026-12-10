import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeTone, badgeToneClass } from '../../ui/badge';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfBadgeTone = BadgeTone;
export type SfBadgePosition = 'Top' | 'Bottom';

export interface SfBadgeOptions {
  tone?: SfBadgeTone;
  pill?: boolean;
  dot?: boolean;
  overlay?: boolean;
  position?: SfBadgePosition;
  cssClass?: string;
  motion?: MotionInput;
}

/**
 * CSS badge (`e-badge`). Tone and pill classes come from `badgeToneClass` in shared/ui/badge.ts.
 * `overlay` anchors projected content and floats the badge on its corner.
 */
@Component({
  selector: 'app-sf-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="resolvedMotion()" variant="none">
      <span
        class="sf-badge-anchor"
        [class.is-overlay]="view().overlay"
        [class.is-inline]="!view().overlay"
        [class]="view().overlay ? '' : view().classes"
        [attr.aria-label]="view().dot ? view().text || null : null"
      >
        @if (!view().overlay && !view().dot && view().text) {
          {{ view().text }}
        }
        <ng-content />
        @if (view().overlay) {
          <span [class]="view().classes">
            @if (!view().dot) {
              {{ view().text }}
            }
          </span>
        }
      </span>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-flex; vertical-align: middle; max-width: 100%; }
    .sf-badge-anchor { display: inline-flex; align-items: center; max-width: 100%; }
    .sf-badge-anchor.is-overlay { position: relative; }
    .sf-badge-anchor.is-inline.e-badge-dot,
    .sf-badge-anchor.is-inline .e-badge-dot {
      position: relative;
      top: auto;
      left: auto;
      transform: none;
    }
  `,
})
export class SfBadgeComponent {
  readonly text = input('');
  readonly tone = input<SfBadgeTone>('info');
  readonly pill = input(true);
  readonly dot = input(false);
  readonly overlay = input(false);
  readonly position = input<SfBadgePosition>('Top');
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfBadgeOptions>({});

  protected resolvedMotion(): MotionInput {
    return this.options().motion ?? this.motion();
  }

  protected readonly view = computed(() => {
    const options = this.options();
    const tone = options.tone ?? this.tone();
    const pill = options.pill ?? this.pill();
    const dot = options.dot ?? this.dot();
    const overlay = options.overlay ?? this.overlay();
    const position = options.position ?? this.position();
    const classes = [badgeToneClass(tone, pill && !dot)];
    if (dot) {
      classes.push('e-badge-dot');
    }
    if (overlay) {
      classes.push('e-badge-overlap');
      if (!dot) classes.push('e-badge-notification');
    }
    if (position === 'Bottom') {
      classes.push('e-badge-bottom');
    }
    const extra = options.cssClass ?? this.cssClass();
    if (extra) classes.push(extra);
    return {
      classes: classes.join(' '),
      dot,
      overlay,
      text: this.text(),
    };
  });
}
