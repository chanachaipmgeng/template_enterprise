import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { FabModule, type FabModel, type FabPosition } from '@syncfusion/ej2-angular-buttons';
import { MotionInput } from '../../motion/motion-wrapper';
import { sfButtonCssClass, type SfButtonSize, type SfButtonVariant } from '../sf-button-style';

export type SfFabPosition = `${FabPosition}`;

export interface SfFabOptions extends Partial<FabModel> {
  variant?: SfButtonVariant;
  size?: SfButtonSize;
  motion?: MotionInput;
}

/**
 * Floating action button. Motion is ignored: a transformed ancestor changes the fixed position.
 */
@Component({
  selector: 'app-sf-fab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FabModule],
  host: { '[attr.data-sf-motion]': 'ignoredMotion()' },
  template: `
    <div class="sf-anchor" #anchor>
      <button
        ejs-fab
        type="button"
        [content]="resolvedContent()"
        [iconCss]="resolvedIconCss()"
        [iconPosition]="options().iconPosition ?? 'Left'"
        [cssClass]="resolvedCssClass()"
        [disabled]="options().disabled ?? disabled()"
        [isPrimary]="resolvedPrimary()"
        [position]="resolvedPosition()"
        [target]="resolvedTarget(anchor)"
        [visible]="resolvedVisible()"
        [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
        [enableRtl]="options().enableRtl ?? false"
        (click)="clicked.emit($event)"
      >{{ resolvedContent() }}</button>
    </div>
  `,
  styles: `
    :host { display: block; }
    .sf-anchor {
      position: relative;
      min-height: 9rem;
    }
  `,
})
export class SfFabComponent {
  readonly content = input('');
  readonly iconCss = input('');
  readonly position = input<SfFabPosition>('BottomRight');
  readonly target = input<string | HTMLElement>('');
  readonly visible = model(true);
  readonly disabled = input(false);
  readonly isPrimary = input(true);
  readonly variant = input<SfButtonVariant>('normal');
  readonly size = input<SfButtonSize>('normal');
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfFabOptions>({});
  readonly clicked = output<MouseEvent>();

  protected readonly resolvedContent = computed(() => this.options().content ?? this.content());
  protected readonly resolvedIconCss = computed(() => this.options().iconCss ?? this.iconCss());
  protected readonly resolvedPosition = computed(
    () => (this.options().position as SfFabPosition | undefined) ?? this.position(),
  );
  protected readonly resolvedVisible = computed(() => this.options().visible ?? this.visible());
  protected readonly resolvedPrimary = computed(() => this.options().isPrimary ?? this.isPrimary());
  protected readonly resolvedCssClass = computed(() =>
    sfButtonCssClass(
      this.options().variant ?? this.variant(),
      this.options().size ?? this.size(),
      this.options().cssClass ?? this.cssClass(),
    ),
  );
  protected readonly ignoredMotion = computed(() => {
    void this.motion();
    void this.options().motion;
    return 'none';
  });

  protected resolvedTarget(anchor: HTMLElement): string | HTMLElement {
    return this.options().target || this.target() || anchor;
  }
}
