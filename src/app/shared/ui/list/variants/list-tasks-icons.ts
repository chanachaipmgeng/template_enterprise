import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListFrameComponent } from '../list-frame';
import type { ListGlyphName } from '../list-glyph';
import { ListLeadComponent, type ListLeadTone } from '../list-lead';
import { ListRowComponent } from '../list-row';

export interface ListIconTask {
  id: string;
  title: string;
  /** Due date as text. */
  due: string;
  assignee?: string;
  glyph: ListGlyphName;
  tone?: ListLeadTone;
}

/** Task rows led by a tinted icon tile: title, due date and the assignee's avatar on the right. */
@Component({
  selector: 'app-list-tasks-icons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListLeadComponent, PersonAvatarComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (task of items(); track task.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="task.title"
          [subtitle]="task.due"
          [interactive]="true"
          (activated)="opened.emit(task)"
        >
          <app-list-lead lead [glyph]="task.glyph" [tone]="task.tone ?? 'primary'" shape="square" />
          @if (task.assignee) {
            <app-person-avatar trail [name]="task.assignee" [personId]="task.assignee" size="sm" />
          }
        </app-list-row>
      }
    </app-list>
  `,
})
export class ListTasksIconsComponent {
  readonly items = input.required<readonly ListIconTask[]>();
  readonly label = input('งาน');
  readonly opened = output<ListIconTask>();
}
