import { ChangeDetectionStrategy, Component, computed, input, model, output, signal, viewChild } from '@angular/core';
import { TreeViewComponent, TreeViewModule } from '@syncfusion/ej2-angular-navigations';
import {
  DragAndDropEventArgs,
  FieldsSettingsModel,
  NodeExpandEventArgs,
  NodeSelectEventArgs,
  TreeViewModel,
} from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfTreeNode {
  id: string;
  text: string;
  parentId?: string | null;
  iconCss?: string;
  hasChildren?: boolean;
  expanded?: boolean;
  children?: SfTreeNode[];
}

const BOUND = [
  'fields',
  'showCheckBox',
  'allowDragAndDrop',
  'allowEditing',
  'loadOnDemand',
  'fullRowSelect',
  'checkedNodes',
  'expandedNodes',
] as const;

@Component({
  selector: 'app-sf-tree-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TreeViewModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-treeview
        [fields]="bound().fields"
        [showCheckBox]="bound().showCheckBox"
        [allowDragAndDrop]="bound().allowDragAndDrop"
        [allowEditing]="bound().allowEditing"
        [loadOnDemand]="bound().loadOnDemand"
        [fullRowSelect]="bound().fullRowSelect"
        [checkedNodes]="bound().checkedNodes"
        [expandedNodes]="bound().expandedNodes"
        (nodeChecked)="syncChecked()"
        (nodeExpanded)="syncExpanded()"
        (nodeCollapsed)="syncExpanded()"
        (nodeExpanding)="nodeExpanding.emit($event)"
        (nodeDropped)="nodeDropped.emit($event)"
        (nodeSelected)="onSelected($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfTreeViewComponent {
  /** Hierarchical nodes (`children`) or a flat list (`parentId`). Ignored when `fields` or `options.fields` is set. */
  readonly nodes = input<readonly SfTreeNode[]>([]);
  readonly fields = input<FieldsSettingsModel | null>(null);
  readonly showCheckBox = input(false);
  readonly allowDragAndDrop = input(false);
  readonly allowEditing = input(false);
  readonly loadOnDemand = input(true);
  readonly fullRowSelect = input(false);
  readonly checkedNodes = model<readonly string[]>([]);
  readonly expandedNodes = model<readonly string[]>([]);
  /** The tree measures its rows, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<TreeViewModel>>({});
  readonly nodeExpanding = output<NodeExpandEventArgs>();
  readonly nodeDropped = output<DragAndDropEventArgs>();
  readonly nodeSelected = output<string>();

  private readonly host = viewChild(TreeViewComponent);
  private readonly checkedDirty = signal(false);
  private readonly expandedDirty = signal(false);

  protected readonly bound = computed(() => {
    const options = this.options();
    const checked = sfOption(options, 'checkedNodes', [...this.checkedNodes()]);
    const expanded = sfOption(options, 'expandedNodes', [...this.expandedNodes()]);
    return {
      fields: sfOption(options, 'fields', this.fields() ?? fieldsFromNodes(this.nodes())),
      showCheckBox: sfOption(options, 'showCheckBox', this.showCheckBox()),
      allowDragAndDrop: sfOption(options, 'allowDragAndDrop', this.allowDragAndDrop()),
      allowEditing: sfOption(options, 'allowEditing', this.allowEditing()),
      loadOnDemand: sfOption(options, 'loadOnDemand', this.loadOnDemand()),
      fullRowSelect: sfOption(options, 'fullRowSelect', this.fullRowSelect()),
      checkedNodes: options.checkedNodes !== undefined || this.checkedDirty() || checked.length ? checked : undefined,
      expandedNodes: options.expandedNodes !== undefined || this.expandedDirty() || expanded.length ? expanded : undefined,
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected syncChecked(): void {
    queueMicrotask(() => this.commit(this.checkedNodes, this.checkedDirty, this.host()?.checkedNodes ?? []));
  }

  protected syncExpanded(): void {
    queueMicrotask(() => this.commit(this.expandedNodes, this.expandedDirty, this.host()?.expandedNodes ?? []));
  }

  protected onSelected(args: NodeSelectEventArgs): void {
    const id = args.nodeData?.['id'];
    this.nodeSelected.emit(id == null ? '' : String(id));
  }

  private commit(
    nodes: { (): readonly string[]; set(value: string[]): void },
    dirty: { set(value: boolean): void },
    next: readonly string[],
  ): void {
    dirty.set(true);
    const current = nodes();
    if (current.length === next.length && current.every((id, index) => id === next[index])) return;
    nodes.set([...next]);
  }
}

function fieldsFromNodes(nodes: readonly SfTreeNode[]): FieldsSettingsModel {
  const hierarchical = nodes.some((node) => (node.children?.length ?? 0) > 0);
  const dataSource = nodes.map((node) => ({ ...node })) as FieldsSettingsModel['dataSource'];
  if (hierarchical) {
    return {
      dataSource,
      id: 'id',
      text: 'text',
      child: 'children',
      iconCss: 'iconCss',
      expanded: 'expanded',
      hasChildren: 'hasChildren',
    };
  }
  return {
    dataSource,
    id: 'id',
    text: 'text',
    parentID: 'parentId',
    iconCss: 'iconCss',
    expanded: 'expanded',
    hasChildren: 'hasChildren',
  };
}
