import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import {
  BreadCrumbBarService,
  ContextMenuService,
  DetailsViewService,
  FileManagerComponent,
  FileManagerModule,
  LargeIconsViewService,
  NavigationPaneService,
  ToolbarService,
  VirtualizationService,
} from '@syncfusion/ej2-angular-filemanager';
import { FileManagerModel, ViewType } from '@syncfusion/ej2-filemanager';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

/**
 * One row of the in-memory file system. A folder with no `parentId` is the root.
 * When the list has no root, `sfMemoryFileSystem` adds one so File Manager can open.
 * Leave `ajaxSettings.url` unset. File Manager then reads and writes this array and does not call a server.
 */
export interface SfFileEntry {
  id?: string | number;
  name?: string;
  parentId?: string | number | null;
  isFile?: boolean;
  size?: number;
  type?: string;
  hasChild?: boolean;
  filterPath?: string;
  dateCreated?: Date;
  dateModified?: Date;
  imageUrl?: string;
}

/** Breadcrumb and both views are always required. Toolbar, navigation, and the context menu are required while visible. */
export const SF_FILE_MANAGER_PROVIDERS = [
  BreadCrumbBarService,
  LargeIconsViewService,
  DetailsViewService,
  ToolbarService,
  NavigationPaneService,
  ContextMenuService,
];

export const SF_FILE_MANAGER_VIRTUAL_PROVIDERS = [VirtualizationService];

const TOOLBAR_ITEMS = [
  'NewFolder',
  'Upload',
  'Cut',
  'Copy',
  'Paste',
  'Delete',
  'Download',
  'Rename',
  'SortBy',
  'Refresh',
  'Selection',
  'View',
  'Details',
] as const;

const LAYOUT_MENU = ['SortBy', 'View', 'Refresh', '|', 'Paste', '|', 'NewFolder', 'Upload', '|', 'Details', '|', 'SelectAll'];

const BOUND = [
  'view',
  'fileSystemData',
  'navigationPaneSettings',
  'toolbarSettings',
  'contextMenuSettings',
  'uploadSettings',
  'height',
  'width',
  'path',
  'allowDragAndDrop',
] as const;

@Component({
  selector: 'app-sf-file-manager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FileManagerModule, MotionWrapperComponent],
  providers: SF_FILE_MANAGER_PROVIDERS,
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-filemanager
        [view]="bound().view"
        [fileSystemData]="bound().files"
        [navigationPaneSettings]="bound().navigationPaneSettings"
        [toolbarSettings]="bound().toolbarSettings"
        [contextMenuSettings]="bound().contextMenuSettings"
        [uploadSettings]="bound().uploadSettings"
        [height]="bound().height"
        [width]="bound().width"
        [path]="bound().path"
        [allowDragAndDrop]="bound().allowDragAndDrop"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfFileManagerComponent {
  readonly files = input<readonly SfFileEntry[]>([]);
  readonly view = input<ViewType>('Details');
  readonly navigationPane = input(true);
  readonly toolbar = input(true);
  readonly contextMenu = input(true);
  readonly upload = input(true);
  readonly allowedExtensions = input('');
  readonly maxFileSize = input(30_000_000);
  readonly autoUpload = input(true);
  readonly allowDragAndDrop = input(false);
  readonly path = input('/');
  readonly height = input('480px');
  readonly width = input('100%');
  /** The file manager measures its panes, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<FileManagerModel>>({});

  private readonly host = viewChild(FileManagerComponent);
  private readonly memoryRows = computed(() => sfMemoryFileSystem(this.files()).map(toFileRow));

  protected readonly bound = computed(() => {
    const options = this.options();
    const upload = this.upload();
    return {
      view: sfOption(options, 'view', this.view()),
      files: options.fileSystemData ?? this.memoryRows(),
      navigationPaneSettings: sfOption(options, 'navigationPaneSettings', { visible: this.navigationPane() }),
      toolbarSettings: sfOption(options, 'toolbarSettings', {
        visible: this.toolbar(),
        ...(upload ? {} : { items: TOOLBAR_ITEMS.filter((item) => item !== 'Upload') }),
      }),
      contextMenuSettings: sfOption(options, 'contextMenuSettings', {
        visible: this.contextMenu(),
        ...(upload ? {} : { layout: LAYOUT_MENU.filter((item) => item !== 'Upload') }),
      }),
      uploadSettings: sfOption(options, 'uploadSettings', {
        allowedExtensions: this.allowedExtensions(),
        maxFileSize: this.maxFileSize(),
        autoUpload: upload && this.autoUpload(),
      }),
      height: sfOption(options, 'height', this.height()),
      width: sfOption(options, 'width', this.width()),
      path: sfOption(options, 'path', this.path()),
      allowDragAndDrop: sfOption(options, 'allowDragAndDrop', this.allowDragAndDrop()),
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }
}

export function sfMemoryFileSystem(entries: readonly SfFileEntry[]): SfFileEntry[] {
  const rows = entries.map((entry) => ({ ...entry }));
  const childParents = new Set(rows.map((row) => row.parentId).filter((id) => id != null).map((id) => String(id)));
  for (const row of rows) {
    if (row.isFile || row.id == null || row.hasChild != null) continue;
    row.hasChild = childParents.has(String(row.id));
  }
  if (rows.some((row) => row.parentId == null && row.isFile !== true)) return rows;
  const now = new Date();
  rows.unshift({
    id: 'sf-root',
    name: 'root',
    isFile: false,
    hasChild: rows.length > 0,
    size: 0,
    type: '',
    filterPath: '\\',
    dateCreated: now,
    dateModified: now,
  });
  for (const row of rows) {
    if (row.id === 'sf-root' || (row.parentId != null && row.parentId !== '')) continue;
    row.parentId = 'sf-root';
    if (!row.filterPath) row.filterPath = '\\';
  }
  return rows;
}

function toFileRow(entry: SfFileEntry): { [key: string]: Object } {
  const row: { [key: string]: Object } = {};
  for (const [key, value] of Object.entries(entry)) {
    if (value != null) row[key] = value as Object;
  }
  return row;
}
