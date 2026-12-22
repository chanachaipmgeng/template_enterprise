import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListActionComponent } from '../list-action';
import { ListFrameComponent } from '../list-frame';
import { ListMenuComponent, type ListMenuItem } from '../list-menu';
import { ListRowComponent } from '../list-row';

export interface ListDirectMessage {
  id: string;
  name: string;
  time: string;
  text: string;
  read?: boolean;
}

/**
 * Direct messages: avatar, name, time and text, with reply, mark as read and a "more options" menu under the text.
 * Unread rows are bold with a dot. "Mark as read" and the menu write back to `items`.
 */
@Component({
  selector: 'app-list-direct-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListActionComponent, ListMenuComponent, PersonAvatarComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (message of items(); track message.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="message.name"
          [meta]="message.time"
          [description]="message.text"
          [lines]="3"
          [unread]="!message.read"
        >
          <app-person-avatar lead [name]="message.name" [personId]="message.name" size="md" />
          <div class="dm-actions">
            <app-list-action icon="reply" [label]="copy().reply" (click)="replied.emit(message)" />
            <app-list-action icon="check" [label]="copy().markRead" [disabled]="!!message.read" (click)="setRead(message.id, true)" />
            <app-list-menu [items]="menu()" (picked)="onMenu(message.id, $event)" />
          </div>
        </app-list-row>
      }
    </app-list>
  `,
  styles: `
    .dm-actions { display: flex; gap: var(--space-1); margin-inline-start: calc(var(--space-2) * -1); }
  `,
})
export class ListDirectMessagesComponent {
  readonly items = model.required<readonly ListDirectMessage[]>();
  readonly label = input('ข้อความส่วนตัว');
  readonly replied = output<ListDirectMessage>();
  readonly removed = output<ListDirectMessage>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { reply: t('listReply'), markRead: t('listMarkRead') };
  });

  protected readonly menu = computed<ListMenuItem[]>(() => {
    localeSignal();
    return [
      { id: 'unread', label: t('listMarkUnread'), icon: 'mail' },
      { id: 'remove', label: t('listRemove'), icon: 'trash', danger: true },
    ];
  });

  protected setRead(id: string, read: boolean): void {
    this.items.update((list) => list.map((message) => (message.id === id ? { ...message, read } : message)));
  }

  protected onMenu(id: string, action: string): void {
    if (action === 'unread') {
      this.setRead(id, false);
      return;
    }
    const gone = this.items().find((message) => message.id === id);
    this.items.update((list) => list.filter((message) => message.id !== id));
    if (gone) this.removed.emit(gone);
  }
}
