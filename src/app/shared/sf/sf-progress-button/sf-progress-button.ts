import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  ProgressButtonModule,
  type AnimationEffect,
  type AnimationSettingsModel,
  type ProgressButtonModel,
  type ProgressEventArgs,
  type SpinPosition,
  type SpinSettingsModel,
} from '@syncfusion/ej2-angular-splitbuttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import {
  sfButtonCssClass,
  sfFiniteNumber,
  type SfButtonIconPosition,
  type SfButtonSize,
  type SfButtonVariant,
} from '../sf-button-style';

export interface SfProgressButtonOptions extends Partial<ProgressButtonModel> {
  variant?: SfButtonVariant;
  size?: SfButtonSize;
  spinPosition?: SpinPosition;
  animationEffect?: AnimationEffect;
  motion?: MotionInput;
}

@Component({
  selector: 'app-sf-progress-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgressButtonModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="resolvedMotion()" variant="none">
      <button
        ejs-progressbutton
        type="button"
        [content]="resolvedContent()"
        [cssClass]="resolvedCssClass()"
        [disabled]="resolvedDisabled()"
        [duration]="resolvedDuration()"
        [enableProgress]="resolvedEnableProgress()"
        [iconCss]="resolvedIconCss()"
        [iconPosition]="resolvedIconPosition()"
        [isPrimary]="resolvedPrimary()"
        [spinSettings]="spinSettings()"
        [animationSettings]="animationSettings()"
        [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
        (begin)="begin.emit($event)"
        (progress)="progress.emit($event)"
        (end)="end.emit($event)"
        (fail)="fail.emit($event)"
      >{{ resolvedContent() }}</button>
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
  `,
})
export class SfProgressButtonComponent {
  readonly content = input('');
  readonly variant = input<SfButtonVariant>('normal');
  readonly size = input<SfButtonSize>('normal');
  readonly iconCss = input('');
  readonly iconPosition = input<SfButtonIconPosition>('Left');
  readonly duration = input<number | string>(2000);
  readonly enableProgress = input(false);
  readonly spinPosition = input<SpinPosition>('Left');
  readonly animationEffect = input<AnimationEffect>('None');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfProgressButtonOptions>({});
  readonly begin = output<ProgressEventArgs>();
  readonly progress = output<ProgressEventArgs>();
  readonly end = output<ProgressEventArgs>();
  readonly fail = output<Event>();

  protected readonly resolvedContent = computed(() => this.options().content ?? this.content());
  protected readonly resolvedDisabled = computed(() => this.options().disabled ?? this.disabled());
  protected readonly resolvedEnableProgress = computed(() => this.options().enableProgress ?? this.enableProgress());
  protected readonly resolvedDuration = computed(() =>
    sfFiniteNumber(this.options().duration ?? this.duration(), 2000),
  );
  protected readonly resolvedIconCss = computed(() => this.options().iconCss ?? this.iconCss());
  protected readonly resolvedIconPosition = computed(
    () => (this.options().iconPosition as SfButtonIconPosition | undefined) ?? this.iconPosition(),
  );
  protected readonly resolvedVariant = computed(() => this.options().variant ?? this.variant());
  protected readonly resolvedPrimary = computed(() => {
    if (this.options().isPrimary != null) return Boolean(this.options().isPrimary);
    return this.resolvedVariant() === 'primary';
  });
  protected readonly resolvedCssClass = computed(() =>
    sfButtonCssClass(this.resolvedVariant(), this.options().size ?? this.size(), this.options().cssClass ?? this.cssClass()),
  );
  protected readonly resolvedMotion = computed(() => this.options().motion ?? this.motion());
  protected readonly spinSettings = computed<SpinSettingsModel>(() => {
    const spin = this.options().spinSettings ?? {};
    return {
      position: spin.position ?? this.options().spinPosition ?? this.spinPosition(),
      width: spin.width ?? 16,
      ...(spin.template != null ? { template: spin.template } : {}),
    };
  });
  protected readonly animationSettings = computed<AnimationSettingsModel>(() => {
    const animation = this.options().animationSettings ?? {};
    return {
      effect: animation.effect ?? this.options().animationEffect ?? this.animationEffect(),
      duration: sfFiniteNumber(animation.duration, 400),
      easing: animation.easing ?? 'ease',
    };
  });
}
