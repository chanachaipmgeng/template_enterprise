import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListActionComponent } from '../list-action';
import { ListCheckComponent } from '../list-check';
import { ListFrameComponent } from '../list-frame';
import { toggleId } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListMail {
  id: string;
  from: string;
  subject: string;
  preview: string;
  /** Time as text, for example `09:41` or `เมื่อวาน`. */
  time: string;
  read?: boolean;
  starred?: boolean;
}

/**
 * Inbox rows: checkbox, star, avatar, sender, time, subject and a one-line preview.
 * Unread mail is bold with a dot. Opening a message marks it read. Star and read state write back to `items`.
 */
@Component({
  selector: 'app-list-inbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListCheckComponent, ListActionComponent, PersonAvatarComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (mail of items(); track mail.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="mail.from"
          [meta]="mail.time"
          [subtitle]="mail.subject"
          [description]="mail.preview"
          [lines]="1"
          [unread]="!mail.read"
          [selected]="selectedIds().includes(mail.id)"
          [interactive]="true"
          (activated)="open(mail)"
        >
          <app-list-check
            lead
            [label]="copy().select + ': ' + mail.subject"
            [checked]="selectedIds().includes(mail.id)"
            (checkedChange)="select(mail.id)"
          />
          <app-list-action
            lead
            icon="star"
            [label]="copy().star"
            [pressed]="!!mail.starred"
            (click)="star(mail.id)"
          />
          <app-person-avatar lead [name]="mail.from" [personId]="mail.from" size="sm" />
        </app-list-row>
      }
    </app-list>
  `,
})
export class ListInboxComponent {
  readonly items = model.required<readonly ListMail[]>();
  readonly selectedIds = model<readonly string[]>([]);
  readonly label = input('กล่องข้อความ');
  readonly opened = output<ListMail>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { select: t('listSelectRow'), star: t('listStar') };
  });

  protected select(id: string): void {
    this.selectedIds.update((ids) => toggleId(ids, id));
  }

  protected star(id: string): void {
    this.items.update((list) => list.map((mail) => (mail.id === id ? { ...mail, starred: !mail.starred } : mail)));
  }

  protected open(mail: ListMail): void {
    this.items.update((list) => list.map((row) => (row.id === mail.id ? { ...row, read: true } : row)));
    this.opened.emit({ ...mail, read: true });
  }
}
