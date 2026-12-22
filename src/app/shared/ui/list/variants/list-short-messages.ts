import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListFrameComponent } from '../list-frame';
import { ListMenuComponent, type ListMenuItem } from '../list-menu';
import { ListRowComponent } from '../list-row';

export interface ListShortMessage {
  id: string;
  name: string;
  text: string;
  /** Time as text, for example `10:24`. */
  time: string;
  /** Picture. Without it the avatar shows the initials of `name`. */
  avatarUrl?: string;
}

export interface ListShortMessagePick {
  message: ListShortMessage;
  action: string;
}

/** Short messages: avatar or initials, name, text, time and a "more options" menu on the right. */
@Component({
  selector: 'app-list-short-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListMenuComponent, PersonAvatarComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (message of items(); track message.id; let i = $index) {
        <app-list-row [index]="i" [title]="message.name" [meta]="message.time" [description]="message.text" [lines]="3">
          <app-person-avatar lead [name]="message.name" [personId]="message.name" [avatarUrl]="message.avatarUrl" size="md" />
          <app-list-menu trail [items]="menuItems().length ? menuItems() : defaults()" (picked)="picked.emit({ message, action: $event })" />
        </app-list-row>
      }
    </app-list>
  `,
})
export class ListShortMessagesComponent {
  readonly items = input.required<readonly ListShortMessage[]>();
  readonly label = input('ข้อความสั้น');
  /** Menu entries. Leave empty for "Reply" and "Delete". */
  readonly menuItems = input<readonly ListMenuItem[]>([]);
  readonly picked = output<ListShortMessagePick>();

  protected readonly defaults = computed<ListMenuItem[]>(() => {
    localeSignal();
    return [
      { id: 'reply', label: t('listReply'), icon: 'reply' },
      { id: 'remove', label: t('listRemove'), icon: 'trash', danger: true },
    ];
  });
}
