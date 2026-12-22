import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { localeSignal } from '../../../../core/i18n';
import { formatRelativeTime } from '../../relative-time';
import { ListFrameComponent } from '../list-frame';
import { ListRowComponent } from '../list-row';

export interface ListMessage {
  id: string;
  title: string;
  text: string;
  /** ISO date. Shown as a relative time such as "2 ชั่วโมงที่แล้ว". */
  at: string;
  read?: boolean;
}

/** Plain message rows without an avatar: title, relative time and a two-line description. */
@Component({
  selector: 'app-list-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (message of items(); track message.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="message.title"
          [meta]="time(message.at)"
          [description]="message.text"
          [unread]="message.read === false"
          [interactive]="true"
          (activated)="opened.emit(message)"
        />
      }
    </app-list>
  `,
})
export class ListMessagesComponent {
  readonly items = input.required<readonly ListMessage[]>();
  readonly label = input('ข้อความ');
  readonly opened = output<ListMessage>();

  protected time(at: string): string {
    localeSignal();
    return formatRelativeTime(at);
  }
}
