import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListFrameComponent } from '../list-frame';
import { badgeCount, searchItems } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListChat {
  id: string;
  name: string;
  last: string;
  /** Time as text, for example `10:24`. */
  time: string;
  unread?: number;
}

/**
 * Conversation list: a search box, then avatar, name, time, last message and an unread count.
 * Opening a chat sets `activeId` and clears its count in `items`.
 */
@Component({
  selector: 'app-list-chats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, PersonAvatarComponent, SfTextboxComponent],
  template: `
    <app-list [label]="label()" [empty]="!visible().length">
      <app-sf-textbox
        header
        prependIcon="e-icons e-search"
        [placeholder]="copy().search"
        [showClearButton]="true"
        [value]="query()"
        (valueChange)="query.set($event)"
      />
      @for (chat of visible(); track chat.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="chat.name"
          [meta]="chat.time"
          [description]="chat.last"
          [lines]="1"
          [unread]="!!chat.unread"
          [selected]="activeId() === chat.id"
          [interactive]="true"
          (activated)="open(chat.id)"
        >
          <app-person-avatar lead [name]="chat.name" [personId]="chat.name" size="md" />
          @if (chat.unread) {
            <span trail class="lc-count">
              <span aria-hidden="true">{{ badge(chat.unread) }}</span>
              <span class="ui-visually-hidden">{{ chat.unread }} {{ copy().unread }}</span>
            </span>
          }
        </app-list-row>
      }
    </app-list>
  `,
  styles: `
    .lc-count {
      display: inline-grid;
      place-items: center;
      min-width: 22px;
      height: 22px;
      padding-inline: var(--space-2);
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class ListChatsComponent {
  readonly items = model.required<readonly ListChat[]>();
  readonly activeId = model<string | null>(null);
  readonly label = input('การสนทนา');

  protected readonly query = signal('');
  protected readonly visible = computed(() => searchItems(this.items(), this.query(), (chat) => [chat.name, chat.last]));
  protected readonly copy = computed(() => {
    localeSignal();
    return { search: t('listSearch'), unread: t('listUnread') };
  });

  protected badge(count: number): string {
    return badgeCount(count);
  }

  protected open(id: string): void {
    this.activeId.set(id);
    this.items.update((list) => list.map((chat) => (chat.id === id ? { ...chat, unread: 0 } : chat)));
  }
}
