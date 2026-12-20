import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfAvatarSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';
export type SfAvatarShape = 'circle' | 'square';
export type SfAvatarBadgeTone = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

export interface SfAvatarBadge {
  text?: string;
  tone?: SfAvatarBadgeTone;
  /** Dot draws a status pip. A text badge draws a count. */
  dot?: boolean;
}

export interface SfAvatarOptions {
  size?: SfAvatarSize;
  shape?: SfAvatarShape;
  image?: string;
  initials?: string;
  icon?: string;
  alt?: string;
  /** `null` clears a badge set by the `badge` input. */
  badge?: SfAvatarBadge | null;
  cssClass?: string;
  motion?: MotionInput;
}

const SIZE_CLASS: Record<SfAvatarSize, string> = {
  xsmall: 'e-avatar-xsmall',
  small: 'e-avatar-small',
  medium: '',
  large: 'e-avatar-large',
  xlarge: 'e-avatar-xlarge',
};

/**
 * Syncfusion `e-avatar`: size, circle or square, image, initials, icon, badge.
 * `app-person-avatar` does not delegate here. It owns the identity color,
 * the unassigned state, and its own failed-image fallback. Use this wrapper
 * when a screen wants the Syncfusion avatar skin.
 */
@Component({
  selector: 'app-sf-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="none">
      <span class="sf-avatar" [attr.aria-label]="mode() === 'icon' ? resolvedAlt() : null">
        <span [class]="avatarClass()">
          @if (mode() === 'image') {
            <img [src]="resolvedImage()" [alt]="resolvedAlt()" (error)="onImageError()" />
          } @else if (mode() === 'icon') {
            <span [class]="resolvedIcon()" aria-hidden="true"></span>
          } @else {
            {{ resolvedInitials() }}
          }
        </span>
        @if (showBadge()) {
          <span [class]="badgeClass()">{{ badgeModel()?.dot ? '' : badgeModel()?.text }}</span>
        }
      </span>
    </app-motion-wrapper>
  `,
  styles: `
    :host {
      display: inline-flex;
      vertical-align: middle;
      max-width: 100%;
    }
    :host ::ng-deep app-motion-wrapper,
    :host ::ng-deep .motion-wrap {
      display: inline-flex;
      flex: 0 0 auto;
      width: auto;
      height: auto;
    }
    .sf-avatar {
      position: relative;
      display: inline-flex;
    }
    .sf-avatar > .e-badge {
      left: auto;
      right: 0;
      top: 0;
      transform: translate(35%, -35%);
    }
  `,
})
export class SfAvatarComponent {
  readonly size = input<SfAvatarSize>('medium');
  readonly shape = input<SfAvatarShape>('square');
  readonly image = input('');
  readonly initials = input('');
  readonly icon = input('');
  readonly alt = input('');
  readonly badge = input<SfAvatarBadge | null>(null);
  readonly cssClass = input('');
  /** Inline avatar. The motion wrapper stays off unless a caller opts in. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfAvatarOptions>({});

  private readonly imageFailed = signal(false);

  constructor() {
    effect(() => {
      void this.options().image;
      void this.image();
      this.imageFailed.set(false);
    });
  }

  protected readonly resolvedImage = computed(() => {
    const url = (this.options().image ?? this.image()).trim();
    if (!url || this.imageFailed()) return '';
    return url;
  });

  protected readonly resolvedIcon = computed(() => (this.options().icon ?? this.icon()).trim());
  protected readonly resolvedInitials = computed(() => (this.options().initials ?? this.initials()).trim());
  protected readonly resolvedAlt = computed(() => {
    const alt = (this.options().alt ?? this.alt()).trim();
    return alt || this.resolvedInitials();
  });

  protected readonly mode = computed<'image' | 'icon' | 'initials'>(() => {
    if (this.resolvedImage()) return 'image';
    if (this.resolvedIcon()) return 'icon';
    return 'initials';
  });

  protected readonly avatarClass = computed(() => {
    const size = this.options().size ?? this.size();
    const shape = this.options().shape ?? this.shape();
    const parts = ['e-avatar'];
    const sizeClass = SIZE_CLASS[size];
    if (sizeClass) parts.push(sizeClass);
    if (shape === 'circle') parts.push('e-avatar-circle');
    const extra = this.options().cssClass ?? this.cssClass();
    if (extra) parts.push(extra);
    return parts.join(' ');
  });

  protected readonly badgeModel = computed(() => {
    const options = this.options();
    if ('badge' in options) return options.badge ?? null;
    return this.badge();
  });

  protected readonly showBadge = computed(() => {
    const badge = this.badgeModel();
    return Boolean(badge && (badge.dot || badge.text));
  });

  protected readonly badgeClass = computed(() => {
    const badge = this.badgeModel();
    if (!badge) return '';
    const parts = ['e-badge', `e-badge-${badge.tone ?? 'primary'}`, 'e-badge-overlap'];
    if (badge.dot) parts.push('e-badge-dot');
    else parts.push('e-badge-notification', 'e-badge-circle');
    return parts.join(' ');
  });

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
