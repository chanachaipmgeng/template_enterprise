import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogNumber, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SF_SANKEY_GAP, SfSankeyComponent, type SfSankeyLink, type SfSankeyLinkColor, type SfSankeyNode } from './sf-sankey';

const COLORS = ['source', 'target', 'fixed'] as const satisfies readonly SfSankeyLinkColor[];

const NODES: SfSankeyNode[] = [
  { id: 'intake', label: 'รับเรื่อง' },
  { id: 'draft', label: 'ร่าง' },
  { id: 'review', label: 'ตรวจ' },
  { id: 'done', label: 'เสร็จ' },
  { id: 'hold', label: 'พัก' },
];

const LINKS: SfSankeyLink[] = [
  { source: 'intake', target: 'draft', value: 18 },
  { source: 'intake', target: 'review', value: 6 },
  { source: 'draft', target: 'review', value: 14 },
  { source: 'draft', target: 'hold', value: 4 },
  { source: 'review', target: 'done', value: 16 },
  { source: 'hold', target: 'review', value: 3 },
];

@Component({
  selector: 'app-sf-sankey-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSankeyComponent],
  template: `
    <app-sf-sankey
      [nodes]="nodes"
      [links]="links"
      [nodeWidth]="nodeWidth()"
      [nodePadding]="nodePadding()"
      [linkColor]="linkColor()"
      height="220px"
      motion="none"
    />
    <p class="fine">{{ gap.package }} {{ gap.checkedVersion }} · {{ nodes.length }} โหนด · {{ links.length }} เส้น</p>
  `,
  styles: `.fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }`,
})
export class SfSankeyCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly gap = SF_SANKEY_GAP;
  protected readonly nodes = NODES;
  protected readonly links = LINKS;
  protected readonly nodeWidth = computed(() => catalogNumber(this.ctx, 'nodeWidth', 16));
  protected readonly nodePadding = computed(() => catalogNumber(this.ctx, 'nodePadding', 12));
  protected readonly linkColor = computed(() => catalogOneOf(this.ctx, 'linkColor', COLORS, 'source'));
}
