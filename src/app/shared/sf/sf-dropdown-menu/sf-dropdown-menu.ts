import { ChangeDetectionStrategy, Component, computed, input, output, TemplateRef } from '@angular/core';
import {
  DropDownButtonModule,
  type DropDownButtonModel,
  type ItemModel,
  type MenuEventArgs,
} from '@syncfusion/ej2-angular-splitbuttons';
import { MotionInput } from '../../motion/motion-wrapper';
import {
  sfButtonCssClass,
  type SfButtonSize,
  type SfButtonVariant,
  type SfSplitIconPosition,
} from '../sf-button-style';

export interface SfMenuItem {
  id?: string;
  text?: string;
  iconCss?: string;
  separator?: boolean;
  url?: string;
  disabled?: boolean;
}

export interface SfDropdownMenuOptions extends Partial<DropDownButtonModel> {
  variant?: SfButtonVariant;
  size?: SfButtonSize;
  motion?: MotionInput;
}

/**
 * DropDownButton menu. Motion is ignored: a transformed ancestor misplaces the popup.
 */
@Component({
  selector: 'app-sf-dropdown-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DropDownButtonModule],
  host: { '[attr.data-sf-motion]': 'ignoredMotion()' },
  template: `
    <button
      ejs-dropdownbutton
      type="button"
      [content]="resolvedContent()"
      [items]="resolvedItems()"
      [iconCss]="resolvedIconCss()"
      [iconPosition]="resolvedIconPosition()"
      [cssClass]="resolvedCssClass()"
      [disabled]="resolvedDisabled()"
      [itemTemplate]="resolvedItemTemplate()"
      [popupWidth]="options().popupWidth ?? 'auto'"
      [createPopupOnClick]="options().createPopupOnClick ?? false"
      [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
      [enableRtl]="options().enableRtl ?? false"
      (select)="onSelect($event)"
    >{{ resolvedContent() }}</button>
  `,
  styles: `
    :host { display: inline-block; vertical-align: middle; }
  `,
})
export class SfDropdownMenuComponent {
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
  readonly options = input<SfDropdownMenuOptions>({});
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

  protected onSelect(event: MenuEventArgs): void {
    this.select.emit(event);
  }
}
