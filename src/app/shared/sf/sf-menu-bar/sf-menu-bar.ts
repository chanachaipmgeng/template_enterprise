import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import { MenuComponent, MenuModule } from '@syncfusion/ej2-angular-navigations';
import { MenuEventArgs, MenuItemModel, MenuModel, Orientation } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfSurfaceMotionClass } from '../../motion/sf-surface-motion';
import { SfMenuItem } from '../sf-context-menu/sf-context-menu';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export type { SfMenuItem };

const BOUND = ['items', 'orientation', 'hamburgerMode', 'showItemOnClick', 'template', 'title', 'target', 'cssClass'] as const;

@Component({
  selector: 'app-sf-menu-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-menu
        [items]="bound().items"
        [orientation]="bound().orientation"
        [hamburgerMode]="bound().hamburgerMode"
        [showItemOnClick]="bound().showItemOnClick"
        [template]="bound().template"
        [title]="bound().title"
        [target]="bound().target"
        [cssClass]="surfaceClass()"
        (select)="select.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    :host ::ng-deep app-motion-wrapper { height: auto; display: block; }
  `,
})
export class SfMenuBarComponent {
  readonly items = input<readonly SfMenuItem[]>([]);
  readonly orientation = input<Orientation>('Horizontal');
  readonly hamburgerMode = input(false);
  readonly showItemOnClick = input(false);
  readonly template = input<string | null>(null);
  readonly title = input('');
  readonly target = input('');
  readonly motion = input<MotionInput>('none');
  /** Eases selected and focused items, including submenus portaled to the body. */
  readonly stateMotion = input(false);
  readonly options = input<Partial<MenuModel>>({});
  readonly select = output<MenuEventArgs>();

  private readonly host = viewChild(MenuComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    const target = sfOption(options, 'target', this.target());
    const template = sfOption(options, 'template', this.template() ?? undefined);
    return {
      items: options.items ?? toMenuItems(this.items()),
      orientation: sfOption(options, 'orientation', this.orientation()),
      hamburgerMode: sfOption(options, 'hamburgerMode', this.hamburgerMode()),
      showItemOnClick: sfOption(options, 'showItemOnClick', this.showItemOnClick()),
      template,
      title: sfOption(options, 'title', this.title()),
      target: target || undefined,
    };
  });

  protected readonly surfaceClass = computed(() =>
    sfSurfaceMotionClass(this.stateMotion(), sfOption(this.options(), 'cssClass', '')),
  );

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }
}

function toMenuItems(items: readonly SfMenuItem[]): MenuItemModel[] {
  return items.map((item) => {
    const next: MenuItemModel = {
      id: item.id,
      text: item.text,
      iconCss: item.iconCss,
      url: item.url,
      separator: item.separator ?? false,
      htmlAttributes: item.htmlAttributes,
    };
    if (item.items?.length) next.items = toMenuItems(item.items);
    return next;
  });
}
