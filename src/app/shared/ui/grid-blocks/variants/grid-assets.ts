import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { ConfirmService } from '../../../../core/confirm.service';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { GridBlockComponent } from '../grid-block';
import { ASSET_STATUS_TONES, GridAsset } from '../grid-model';
import { GridPersonComponent } from '../grid-person';
import { GridRowAction, GridRowActionsComponent } from '../grid-row-actions';

export interface GridAssetChange {
  kind: 'edit' | 'delete';
  asset: GridAsset;
}

/**
 * Asset register: edit opens a small form above the grid, delete asks for confirmation first.
 * The block keeps its own copy of the rows and reports each change through `changed`.
 */
@Component({
  selector: 'app-grid-assets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    GridBlockComponent,
    GridPersonComponent,
    GridRowActionsComponent,
    SfButtonComponent,
    SfDropdownComponent,
    SfGridComponent,
    SfTextboxComponent,
  ],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      @if (editing(); as asset) {
        <div class="ga-edit ui-rise" role="group" [attr.aria-label]="copy().edit + ' ' + asset.code">
          <app-sf-textbox
            class="ga-field"
            [value]="draftName()"
            [placeholder]="copy().name"
            floatLabelType="Auto"
            (valueChange)="draftName.set($event)"
          />
          <app-sf-dropdown class="ga-field" [data]="statusData" [value]="draftStatus()" (valueChange)="draftStatus.set($event)" />
          <span class="ga-buttons">
            <app-sf-button variant="primary" size="small" [content]="copy().save" [stateMotion]="true" (clicked)="save()" />
            <app-sf-button variant="flat" size="small" [content]="copy().cancel" [stateMotion]="true" (clicked)="editing.set(null)" />
          </span>
        </div>
      }
      <app-sf-grid
        [data]="items()"
        [columns]="columns()"
        [options]="options"
        [cellTemplates]="{ name: nameCell, assignee: assigneeCell, actions: actionsCell }"
      />
    </app-grid-block>

    <ng-template #nameCell let-row>
      <span class="ga-name">
        <strong>{{ row.name }}</strong>
        <small>{{ row.category }}</small>
      </span>
    </ng-template>
    <ng-template #assigneeCell let-row>
      @if (row.assignee) {
        <app-grid-person [name]="row.assignee" size="xs" />
      } @else {
        <span class="ga-none">—</span>
      }
    </ng-template>
    <ng-template #actionsCell let-row>
      <app-grid-row-actions [actions]="rowActions()" [subject]="row.code" (action)="act($event, row)" />
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ga-edit {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--primary) 8%, var(--surface-glass-strong));
    }
    .ga-field { flex: 1 1 200px; min-width: 0; }
    .ga-buttons { display: inline-flex; gap: var(--space-2); }
    .ga-name { display: grid; line-height: 1.25; }
    .ga-name small { color: var(--muted); font-size: var(--text-sm); }
    .ga-none { color: var(--muted); }
  `,
})
export class GridAssetsComponent {
  private readonly confirm = inject(ConfirmService);

  readonly rows = input.required<GridAsset[]>();
  readonly title = input('');
  readonly subtitle = input('');
  readonly changed = output<GridAssetChange>();

  protected readonly items = linkedSignal<GridAsset[]>(() => [...this.rows()]);
  protected readonly editing = signal<GridAsset | null>(null);
  protected readonly draftName = signal('');
  protected readonly draftStatus = signal('');

  protected readonly statusData = Object.keys(ASSET_STATUS_TONES).map((status) => ({ id: status, text: status }));

  protected readonly options = listGridOptions({
    pageSize: 6,
    pageSizes: false,
    resizable: false,
    motion: 'none',
  });

  protected readonly copy = computed(() => {
    localeSignal();
    return { edit: t('gridEdit'), name: t('gridEditName'), save: t('gridSave'), cancel: t('gridCancel') };
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'code', headerText: t('gridAssetCode'), width: 110, cellType: 'code' },
      { field: 'name', headerText: t('gridAssetName'), width: 220 },
      { field: 'serial', headerText: t('gridAssetSerial'), width: 150, cellType: 'code' },
      { field: 'warrantyEnds', headerText: t('gridAssetWarranty'), width: 140, cellType: 'date' },
      { field: 'status', headerText: t('gridAssetStatus'), width: 140, cellType: 'badge', toneMap: ASSET_STATUS_TONES },
      { field: 'assignee', headerText: t('gridAssetAssignee'), width: 170 },
      { headerText: t('gridAssetActions'), templateKey: 'actions', width: 100, allowSorting: false },
    ];
  });

  protected readonly rowActions = computed<GridRowAction[]>(() => {
    localeSignal();
    return [
      { id: 'edit', label: t('gridEdit'), icon: 'e-icons e-edit' },
      { id: 'delete', label: t('gridDelete'), icon: 'e-icons e-trash', tone: 'danger' },
    ];
  });

  protected async act(id: string, asset: GridAsset): Promise<void> {
    if (id === 'edit') {
      this.draftName.set(asset.name);
      this.draftStatus.set(asset.status);
      this.editing.set(asset);
      return;
    }
    if (id !== 'delete') return;
    const ok = await this.confirm.ask({ title: t('gridDelete'), message: `${t('gridDeleteMessage')}: ${asset.name}`, confirmLabel: t('gridDelete') });
    if (!ok) return;
    this.items.update((list) => list.filter((row) => row.code !== asset.code));
    if (this.editing()?.code === asset.code) this.editing.set(null);
    this.changed.emit({ kind: 'delete', asset });
  }

  protected save(): void {
    const asset = this.editing();
    const name = this.draftName().trim();
    if (!asset || !name) return;
    const next: GridAsset = { ...asset, name, status: this.draftStatus() || asset.status };
    this.items.update((list) => list.map((row) => (row.code === asset.code ? next : row)));
    this.editing.set(null);
    this.changed.emit({ kind: 'edit', asset: next });
  }
}
