import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ListCheckComponent } from '../list-check';
import { ListFrameComponent } from '../list-frame';
import { toggleId } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListTask {
  id: string;
  title: string;
  description?: string;
  /** Due date as text, for example `12 ม.ค.`. */
  due?: string;
  assignee?: string;
  isNew?: boolean;
}

/** Task list with a checkbox on each row, a "New" badge, a due date and the assignee's avatar. */
@Component({
  selector: 'app-list-tasks-check',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListCheckComponent, PersonAvatarComponent, SfBadgeComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (item of items(); track item.id; let i = $index) {
        <app-list-row
          [index]="i"
          [title]="item.title"
          [description]="item.description ?? ''"
          [meta]="item.due ?? ''"
          [selected]="selectedIds().includes(item.id)"
        >
          <app-list-check
            lead
            [label]="copy().select + ': ' + item.title"
            [checked]="selectedIds().includes(item.id)"
            (checkedChange)="toggle(item.id)"
          />
          @if (item.isNew) {
            <app-sf-badge afterTitle [text]="copy().new" tone="primary" />
          }
          @if (item.assignee) {
            <app-person-avatar trail [name]="item.assignee" [personId]="item.assignee" size="sm" />
          }
        </app-list-row>
      }
    </app-list>
  `,
})
export class ListTasksCheckComponent {
  readonly items = input.required<readonly ListTask[]>();
  readonly selectedIds = model<readonly string[]>([]);
  readonly label = input('รายการงาน');

  protected readonly copy = computed(() => {
    localeSignal();
    return { new: t('listNew'), select: t('listSelectRow') };
  });

  protected toggle(id: string): void {
    this.selectedIds.update((ids) => toggleId(ids, id));
  }
}
