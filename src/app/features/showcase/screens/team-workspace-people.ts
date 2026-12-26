import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import {
  ListFrameComponent,
  ListGlyphComponent,
  ListMenuComponent,
  ListRowComponent,
  PersonAvatarComponent,
  StatusBadgeComponent,
  type ListMenuItem,
} from '../../../shared/ui';
import type { TeamPerson } from './team-workspace-model';

export interface TeamPeopleCopy {
  tabPeople: string;
  peopleEmpty: string;
  search: string;
  filterTeam: string;
  filterStatus: string;
  invited: string;
  active: string;
  roleLocked: string;
  remove: string;
}

export interface TeamPersonRow {
  person: TeamPerson;
  title: string;
  line: string;
  seen: string;
  canChangeRole: boolean;
  canRemove: boolean;
  roleLabel: string;
}

/** People pane: search, team/status filters, and the roster. */
@Component({
  selector: 'app-team-workspace-people',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ListFrameComponent,
    ListGlyphComponent,
    ListRowComponent,
    ListMenuComponent,
    PersonAvatarComponent,
    StatusBadgeComponent,
    SfDropdownComponent,
  ],
  template: `
    <app-list [label]="copy().tabPeople" [empty]="rows().length === 0" [emptyLabel]="copy().peopleEmpty">
      <div header class="tw-tools ui-toolbar">
        <label class="tw-search">
          <app-list-glyph name="search" />
          <input
            class="e-input"
            type="search"
            [value]="query()"
            [placeholder]="copy().search"
            [attr.aria-label]="copy().search"
            (input)="queryChange.emit(read($event))"
          />
        </label>
        <app-sf-dropdown
          class="tw-filter"
          [data]="teamFilterData()"
          [value]="teamFilter()"
          [attr.aria-label]="copy().filterTeam"
          (valueChange)="teamFilterChange.emit($event)"
        />
        <app-sf-dropdown
          class="tw-filter"
          [data]="statusFilterData()"
          [value]="statusFilter()"
          [attr.aria-label]="copy().filterStatus"
          (valueChange)="statusFilterChange.emit($event)"
        />
      </div>
      @for (row of rows(); track row.person.id; let i = $index) {
        <div [id]="'team-person-' + row.person.id" tabindex="-1" class="tw-person">
          <app-list-row
            [index]="i"
            [title]="row.title"
            [subtitle]="row.person.email"
            [description]="row.line"
            [meta]="row.seen"
            [selected]="focusId() === row.person.id"
          >
            <app-person-avatar lead [personId]="row.person.id" [name]="row.person.name" size="md" />
            <div trail class="tw-trail">
              <app-status-badge
                [label]="row.person.status === 'invited' ? copy().invited : copy().active"
                [tone]="row.person.status === 'invited' ? 'warning' : 'success'"
              />
              @if (row.canChangeRole) {
                <app-sf-dropdown
                  class="tw-role"
                  width="128px"
                  [data]="roleData()"
                  [value]="row.person.role"
                  [attr.aria-label]="row.roleLabel"
                  (valueChange)="roleChange.emit({ person: row.person, role: $event })"
                />
              } @else {
                <span class="tw-locked">{{ copy().roleLocked }}</span>
              }
              @if (row.canRemove) {
                <app-list-menu [items]="removeItems()" [label]="copy().remove" (picked)="removed.emit(row.person)" />
              }
            </div>
          </app-list-row>
        </div>
      }
    </app-list>
  `,
  styles: `:host { display: contents; }`,
})
export class TeamWorkspacePeopleComponent {
  readonly copy = input.required<TeamPeopleCopy>();
  readonly rows = input<readonly TeamPersonRow[]>([]);
  readonly query = input('');
  readonly teamFilter = input('all');
  readonly statusFilter = input('all');
  readonly teamFilterData = input<readonly { id: string; text: string }[]>([]);
  readonly statusFilterData = input<readonly { id: string; text: string }[]>([]);
  readonly roleData = input<readonly { id: string; text: string }[]>([]);
  readonly removeItems = input<readonly ListMenuItem[]>([]);
  readonly focusId = input<string | null>(null);

  readonly queryChange = output<string>();
  readonly teamFilterChange = output<string>();
  readonly statusFilterChange = output<string>();
  readonly roleChange = output<{ person: TeamPerson; role: string }>();
  readonly removed = output<TeamPerson>();

  protected read(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
