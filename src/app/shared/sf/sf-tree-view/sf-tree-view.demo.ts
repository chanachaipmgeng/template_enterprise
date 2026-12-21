import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TreeViewModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfTreeNode, SfTreeViewComponent } from './sf-tree-view';

const NODES: SfTreeNode[] = [
  {
    id: 'hq',
    text: 'สำนักงานใหญ่',
    expanded: true,
    children: [
      { id: 'ops', text: 'ปฏิบัติการ' },
      { id: 'fin', text: 'การเงิน' },
      { id: 'people', text: 'บุคคล' },
    ],
  },
  {
    id: 'branch',
    text: 'สาขา',
    children: [
      { id: 'north', text: 'ภาคเหนือ' },
      { id: 'south', text: 'ภาคใต้' },
    ],
  },
];

@Component({
  selector: 'app-sf-tree-view-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTreeViewComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ช่องติ๊ก">
        <app-sf-tree-view
          [nodes]="nodes"
          [showCheckBox]="true"
          [checkedNodes]="checked()"
          [expandedNodes]="expanded()"
          motion="none"
          [options]="options()"
          (checkedNodesChange)="checked.set($event)"
          (expandedNodesChange)="expanded.set($event)"
          (nodeSelected)="selected.set($event)"
        />
        <p class="fine">เลือก: {{ selected() || 'ยังไม่เลือก' }} · ติ๊ก: {{ checked().join(', ') || 'ไม่มี' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ลากวาง">
        <app-sf-tree-view [nodes]="dragNodes" [allowDragAndDrop]="true" [expandedNodes]="dragExpanded" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="เลือกทั้งแถว">
        <app-sf-tree-view [nodes]="rowNodes" [fullRowSelect]="true" [expandedNodes]="rowExpanded" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfTreeViewCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly nodes = NODES;
  protected readonly dragNodes = prefixNodes(NODES, 'drag');
  protected readonly rowNodes = prefixNodes(NODES, 'row');
  protected readonly dragExpanded = ['drag-hq'];
  protected readonly rowExpanded = ['row-hq'];
  protected readonly checked = signal<readonly string[]>([]);
  protected readonly expanded = signal<readonly string[]>(['hq']);
  protected readonly selected = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<TreeViewModel>);
}

function prefixNodes(nodes: readonly SfTreeNode[], prefix: string): SfTreeNode[] {
  return nodes.map((node) => ({
    ...node,
    id: `${prefix}-${node.id}`,
    children: node.children ? prefixNodes(node.children, prefix) : undefined,
  }));
}
