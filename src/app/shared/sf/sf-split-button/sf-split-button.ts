import { ChangeDetectionStrategy, Component, computed, input, output, TemplateRef } from '@angular/core';
import {
  SplitButtonModule,
  type ItemModel,
  type MenuEventArgs,
  type SplitButtonModel,
} from '@syncfusion/ej2-angular-splitbuttons';
import { MotionInput } from '../../motion/motion-wrapper';
import { type SfMenuItem } from '../sf-dropdown-menu/sf-dropdown-menu';
import {
  sfButtonCssClass,
  type SfButtonSize,
  type SfButtonVariant,
  type SfSplitIconPosition,
} from '../sf-button-style';

export interface SfSplitButtonClick {
  element?: HTMLElement;
}

export interface SfSplitButtonOptions extends Partial<SplitButtonModel> {
  variant?: SfButtonVariant;
  size?: SfButtonSize;
  motion?: MotionInput;
}

/**
 * Split button. Motion is ignored: a transformed ancestor misplaces the menu popup.
 */
@Component({
  selector: 'app-sf-split-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SplitButtonModule],
  host: { '[attr.data-sf-motion]': 'ignoredMotion()' },
  template: `
    <ejs-splitbutton
      [content]="resolvedContent()"
      [items]="resolvedItems()"
      [iconCss]="resolvedIconCss()"
      [iconPosition]="resolvedIconPosition()"
      [cssClass]="resolvedCssClass()"
      [disabled]="resolvedDisabled()"
      [itemTemplate]="resolvedItemTemplate()"
      [popupWidth]="options().popupWidth ?? 'auto'"
      [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
      [enableRtl]="options().enableRtl ?? false"
      (click)="onClick($event)"
      (select)="onSelect($event)"
    ></ejs-splitbutton>
  `,
  styles: `
    :host { display: inline-block; vertical-align: middle; }
  `,
})
export class SfSplitButtonComponent {
  readonly content = input('');
  readonly items = input<readonly SfMenuItem[]>([]);
  readonly iconCss = input('');
  readonly iconPosition = input<SfSplitIconPosition>('Left');
  readonly variant = input<SfButtonVariant>('normal');
  readonly size = input<SfButtonSize>('normal');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly itemTemplate = input<TemplateRef<unknown> | string | null>(null);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSplitButtonOptions>({});
  readonly click = output<SfSplitButtonClick>();
  readonly select = output<MenuEventArgs>();

  protected readonly resolvedContent = computed(() => this.options().content ?? this.content());
  protected readonly resolvedItems = computed<ItemModel[]>(() => [...(this.options().items ?? this.items())]);
  protected readonly resolvedIconCss = computed(() => this.options().iconCss ?? this.iconCss());
  protected readonly resolvedIconPosition = computed(
    () => (this.options().iconPosition as SfSplitIconPosition | undefined) ?? this.iconPosition(),
  );
  protected readonly resolvedDisabled = computed(() => this.options().disabled ?? this.disabled());
  protected readonly resolvedCssClass = computed(() =>
    sfButtonCssClass(
      this.options().variant ?? this.variant(),
      this.options().size ?? this.size(),
      this.options().cssClass ?? this.cssClass(),
    ),
  );
  protected readonly resolvedItemTemplate = computed(
    () => this.itemTemplate() ?? this.options().itemTemplate ?? '',
  );
  protected readonly ignoredMotion = computed(() => {
    void this.motion();
    void this.options().motion;
    return 'none';
  });

  protected onClick(event: SfSplitButtonClick): void {
    this.click.emit(event);
  }

  protected onSelect(event: MenuEventArgs): void {
    this.select.emit(event);
  }
}
