import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import { AppBarComponent, AppBarModule } from '@syncfusion/ej2-angular-navigations';
import { AppBarColor, AppBarMode, AppBarModel, AppBarPosition } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

const BOUND = ['mode', 'position', 'isSticky', 'colorMode', 'cssClass'] as const;

/**
 * Slots: `[leading]`, default content, `[trailing]`.
 * The trailing slot sits at the end. Color defaults to Inherit so the bar follows the shell surface.
 */
@Component({
  selector: 'app-sf-app-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppBarModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-appbar
        [mode]="bound().mode"
        [position]="bound().position"
        [isSticky]="bound().isSticky"
        [colorMode]="bound().colorMode"
        [cssClass]="bound().cssClass"
      >
        <div class="sf-appbar__row">
          <ng-content select="[leading]" />
          <ng-content />
          <span class="sf-appbar__fill"></span>
          <ng-content select="[trailing]" />
        </div>
      </ejs-appbar>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    :host ::ng-deep app-motion-wrapper { height: auto; display: block; }
    .sf-appbar__row {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      width: 100%;
      min-width: 0;
    }
    .sf-appbar__fill { flex: 1 1 auto; min-width: 8px; }
  `,
})
export class SfAppBarComponent {
  readonly mode = input<AppBarMode>('Regular');
  readonly position = input<AppBarPosition>('Top');
  readonly isSticky = input(false);
  readonly colorMode = input<AppBarColor>('Inherit');
  readonly cssClass = input('');
  /** The bar is a layout strip, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<AppBarModel>>({});

  private readonly host = viewChild(AppBarComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    const cssClass = [sfOption(options, 'cssClass', this.cssClass()), 'sf-appbar'].filter(Boolean).join(' ');
    return {
      mode: sfOption(options, 'mode', this.mode()),
      position: sfOption(options, 'position', this.position()),
      isSticky: sfOption(options, 'isSticky', this.isSticky()),
      colorMode: sfOption(options, 'colorMode', this.colorMode()),
      cssClass,
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }
}
