import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { SF_GRID_GROUP_PROVIDERS, SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import { GridBlockComponent } from '../grid-block';
import { GridCheckCellComponent } from '../grid-check-cell';
import {
  GridPermissionGroup,
  GridPermissionRow,
  GridRole,
  grantedCount,
  permissionRows,
  roleField,
  togglePermission,
} from '../grid-model';

export interface GridPermissionChange {
  /** `group.item`, for example `invoice.approve`. */
  code: string;
  roleId: string;
  granted: boolean;
}

/**
 * Permission matrix: one row per permission grouped by category, one toggle per role.
 * The grid keeps the rows it was given, so toggling does not redraw the table.
 * The toggles read the block's own state instead.
 */
@Component({
  selector: 'app-grid-permissions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SF_GRID_GROUP_PROVIDERS],
  imports: [GridBlockComponent, GridCheckCellComponent, SfBadgeComponent, SfGridComponent],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      <div blockSummary class="gp-roles">
        @for (role of roles(); track role.id) {
          <app-sf-badge [text]="role.label + ' ' + counts()[role.id] + '/' + initial().length" tone="primary" motion="none" />
        }
      </div>
      <app-sf-grid [data]="initial()" [columns]="columns()" [options]="options" [cellTemplates]="{ role: roleCell }" />
    </app-grid-block>

    <ng-template #roleCell let-row let-column="column">
      <app-grid-check-cell
        [checked]="isOn(row.code, column.field)"
        [label]="row.permission + ' — ' + column.headerText"
        (toggled)="toggle(row.code, column.field)"
      />
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gp-roles { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  `,
})
export class GridPermissionsComponent {
  readonly groups = input.required<GridPermissionGroup[]>();
  readonly roles = input.required<GridRole[]>();
  readonly title = input('');
  readonly subtitle = input('');
  readonly permissionChange = output<GridPermissionChange>();

  /** Rows as given. The grid is bound to these. */
  protected readonly initial = computed<GridPermissionRow[]>(() => permissionRows(this.groups(), this.roles()));
  /** Current state; reset whenever the inputs change. */
  protected readonly state = linkedSignal<GridPermissionRow[]>(() => this.initial());

  protected readonly counts = computed(() => {
    const rows = this.state();
    return Object.fromEntries(this.roles().map((role) => [role.id, grantedCount(rows, role.id)])) as Record<string, number>;
  });

  protected readonly options = listGridOptions({
    paging: false,
    search: false,
    sorting: false,
    resizable: false,
    motion: 'none',
    grouping: true,
    model: { groupSettings: { columns: ['category'], showDropArea: false, showGroupedColumn: false } },
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'category', headerText: t('gridPermCategory'), visible: false },
      { field: 'permission', headerText: t('gridPermName'), width: 240 },
      ...this.roles().map<SfGridColumn>((role) => ({
        field: roleField(role.id),
        headerText: role.label,
        templateKey: 'role',
        width: 120,
        textAlign: 'Center',
        allowSorting: false,
      })),
    ];
  });

  protected isOn(code: string, field: string): boolean {
    const row = this.state().find((candidate) => candidate.code === code);
    return row?.[field] === true;
  }

  protected toggle(code: string, field: string): void {
    const roleId = field.replace(/^role_/, '');
    const granted = !this.isOn(code, field);
    this.state.update((rows) => togglePermission(rows, code, roleId));
    this.permissionChange.emit({ code, roleId, granted });
  }
}
