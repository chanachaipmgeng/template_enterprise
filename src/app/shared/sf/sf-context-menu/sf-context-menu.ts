import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import { ContextMenuComponent, ContextMenuModule } from '@syncfusion/ej2-angular-navigations';
import {
  BeforeOpenCloseMenuEventArgs,
  ContextMenuModel,
  MenuEventArgs,
  MenuItemModel,
} from '@syncfusion/ej2-navigations';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfMenuItem {
  id?: string;
  text?: string;
  iconCss?: string;
  url?: string;
  separator?: boolean;
  htmlAttributes?: Record<string, string>;
  items?: SfMenuItem[];
}

const BOUND = ['target', 'items', 'filter', 'showItemOnClick'] as const;

@Component({
  selector: 'app-sf-context-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ContextMenuModule],
  template: `
    <ejs-contextmenu
      [target]="bound().target"
      [items]="bound().items"
      [filter]="bound().filter"
      [showItemOnClick]="bound().showItemOnClick"
      (beforeOpen)="onBeforeOpen($event)"
      (select)="select.emit($event)"
    />
  `,
  styles: `
    :host { display: contents; }
  `,
})
export class SfContextMenuComponent {
  /** CSS selector for the element that opens the menu. */
  readonly target = input('');
  readonly items = input<readonly SfMenuItem[]>([]);
  /** Selector inside `target` that is allowed to open the menu. */
  readonly filter = input('');
  readonly showItemOnClick = input(false);
  readonly options = input<Partial<ContextMenuModel>>({});
  readonly beforeOpen = output<BeforeOpenCloseMenuEventArgs>();
  readonly select = output<MenuEventArgs>();

  private readonly host = viewChild(ContextMenuComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    const target = sfOption(options, 'target', this.target());
    const filter = sfOption(options, 'filter', this.filter());
    return {
      target: target || undefined,
      filter: filter || undefined,
      items: options.items ?? toMenuItems(this.items()),
      showItemOnClick: sfOption(options, 'showItemOnClick', this.showItemOnClick()),
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onBeforeOpen(args: BeforeOpenCloseMenuEventArgs): void {
    this.beforeOpen.emit(args);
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
