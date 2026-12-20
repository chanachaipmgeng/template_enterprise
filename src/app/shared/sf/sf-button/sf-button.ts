import { ChangeDetectionStrategy, Component, computed, effect, input, model, output, viewChild } from '@angular/core';
import { ButtonComponent, ButtonModule, type ButtonModel } from '@syncfusion/ej2-angular-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfSurfaceMotionClass } from '../../motion/sf-surface-motion';
import {
  sfButtonCssClass,
  type SfButtonIconPosition,
  type SfButtonSize,
  type SfButtonVariant,
} from '../sf-button-style';

export type { SfButtonIconPosition, SfButtonSize, SfButtonVariant };

export interface SfButtonOptions extends Partial<ButtonModel> {
  variant?: SfButtonVariant;
  size?: SfButtonSize;
  loading?: boolean;
  motion?: MotionInput;
}

@Component({
  selector: 'app-sf-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="resolvedMotion()" variant="none">
      <button
        ejs-button
        type="button"
        [content]="resolvedContent()"
        [cssClass]="resolvedCssClass()"
        [disabled]="resolvedDisabled()"
        [iconCss]="resolvedIconCss()"
        [iconPosition]="resolvedIconPosition()"
        [isPrimary]="resolvedPrimary()"
        [isToggle]="resolvedToggle()"
        [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
        [enablePersistence]="options().enablePersistence ?? false"
        [enableRtl]="options().enableRtl ?? false"
        [attr.aria-busy]="resolvedLoading() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.title]="title() || null"
        (click)="onClick($event)"
      ></button>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; vertical-align: middle; }
    :host ::ng-deep app-motion-wrapper,
    :host ::ng-deep .motion-wrap {
      display: inline-flex;
      height: auto;
      width: auto;
    }
    :host ::ng-deep .sf-btn-spin.e-btn-icon {
      width: 14px;
      height: 14px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      box-sizing: border-box;
      display: inline-block;
      font-size: 0;
      animation: sf-btn-spin 0.7s linear infinite;
    }
    @keyframes sf-btn-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class SfButtonComponent {
  readonly content = input('');
  readonly variant = input<SfButtonVariant>('normal');
  readonly size = input<SfButtonSize>('normal');
  readonly iconCss = input('');
  readonly iconPosition = input<SfButtonIconPosition>('Left');
  readonly isToggle = input(false);
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly ariaLabel = input('');
  readonly title = input('');
  readonly motion = input<MotionInput>('none');
  /** Eases pressed, active, and focus-visible. No scale, so popups keep their anchor. */
  readonly stateMotion = input(false);
  readonly options = input<SfButtonOptions>({});
  readonly pressed = model(false);
  readonly clicked = output<MouseEvent>();

  private readonly buttonRef = viewChild(ButtonComponent);

  protected readonly resolvedLoading = computed(() => this.options().loading ?? this.loading());
  protected readonly resolvedToggle = computed(() => this.options().isToggle ?? this.isToggle());
  protected readonly resolvedContent = computed(() => this.options().content ?? this.content());
  protected readonly resolvedDisabled = computed(
    () => (this.options().disabled ?? this.disabled()) || this.resolvedLoading(),
  );
  protected readonly resolvedIconCss = computed(() =>
    this.resolvedLoading() ? 'sf-btn-spin' : (this.options().iconCss ?? this.iconCss()),
  );
  protected readonly resolvedIconPosition = computed(
    () => (this.options().iconPosition as SfButtonIconPosition | undefined) ?? this.iconPosition(),
  );
  protected readonly resolvedVariant = computed(() => this.options().variant ?? this.variant());
  protected readonly resolvedPrimary = computed(() => {
    if (this.options().isPrimary != null) return Boolean(this.options().isPrimary);
    return this.resolvedVariant() === 'primary';
  });
  protected readonly resolvedCssClass = computed(() =>
    sfSurfaceMotionClass(
      this.stateMotion(),
      sfButtonCssClass(this.resolvedVariant(), this.options().size ?? this.size(), this.options().cssClass ?? this.cssClass()),
    ),
  );
  protected readonly resolvedMotion = computed(() => this.options().motion ?? this.motion());

  constructor() {
    effect(() => {
      const element = this.buttonRef()?.element;
      if (!element) return;
      element.classList.toggle('e-active', this.resolvedToggle() && this.pressed());
    });
  }

  protected onClick(event: MouseEvent): void {
    this.clicked.emit(event);
    if (!this.resolvedToggle()) return;
    queueMicrotask(() => {
      const active = (event.currentTarget as HTMLElement | null)?.classList.contains('e-active') ?? false;
      if (active !== this.pressed()) this.pressed.set(active);
    });
  }
}
