import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { MenuEventArgs } from '@syncfusion/ej2-angular-splitbuttons';
import { SfButtonComponent, type SfButtonSize, type SfButtonVariant } from '../../sf/sf-button/sf-button';
import { SfDropdownMenuComponent, type SfMenuItem } from '../../sf/sf-dropdown-menu/sf-dropdown-menu';
import { SfSplitButtonComponent, type SfSplitButtonClick } from '../../sf/sf-split-button/sf-split-button';
import { HeaderAction, HeaderActionEvent } from './header-model';

/** Row of header actions: plain buttons, split buttons and menus, all reporting through one output. */
@Component({
  selector: 'app-header-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, SfSplitButtonComponent, SfDropdownMenuComponent],
  template: `
    <div class="ui-header-group">
      @for (item of actions(); track item.id) {
        @switch (item.kind ?? 'button') {
          @case ('split') {
            <app-sf-split-button
              [content]="item.label ?? ''"
              [iconCss]="item.icon ?? ''"
              [items]="menuItems(item)"
              [variant]="variantOf(item)"
              [size]="size()"
              [disabled]="!!item.disabled"
              (click)="onSplitClick(item, $event)"
              (select)="onMenuSelect(item, $event)"
            />
          }
          @case ('menu') {
            <app-sf-dropdown-menu
              [content]="item.label ?? ''"
              [iconCss]="item.icon ?? ''"
              [items]="menuItems(item)"
              [variant]="variantOf(item)"
              [size]="size()"
              [disabled]="!!item.disabled"
              (select)="onMenuSelect(item, $event)"
            />
          }
          @default {
            <app-sf-button
              [content]="item.label ?? ''"
              [iconCss]="item.icon ?? ''"
              [variant]="variantOf(item)"
              [size]="size()"
              [disabled]="!!item.disabled"
              [ariaLabel]="item.ariaLabel ?? item.label ?? ''"
              [title]="item.ariaLabel ?? ''"
              (clicked)="action.emit({ id: item.id })"
            />
          }
        }
      }
    </div>
  `,
  styles: `
    :host { display: inline-block; min-width: 0; }
  `,
})
export class HeaderActionsComponent {
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly size = input<SfButtonSize>('normal');
  readonly action = output<HeaderActionEvent>();

  /** Icon-only actions read better flat; labeled ones keep the default look. */
  protected variantOf(item: HeaderAction): SfButtonVariant {
    return item.variant ?? (item.label ? 'normal' : 'flat');
  }

  protected menuItems(item: HeaderAction): SfMenuItem[] {
    return (item.items ?? []).map((entry) => ({ ...entry }));
  }

  protected onSplitClick(item: HeaderAction, event: SfSplitButtonClick | Event): void {
    // A native click bubbling from the caret is not the main-button click.
    if (event instanceof Event) return;
    this.action.emit({ id: item.id });
  }

  protected onMenuSelect(item: HeaderAction, event: MenuEventArgs): void {
    this.action.emit({ id: item.id, itemId: event.item?.id });
  }
}
