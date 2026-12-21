import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { type ConnectorModel, type LayoutType, type NodeModel } from '@syncfusion/ej2-angular-diagrams';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfDiagramComponent } from './sf-diagram';
import { SF_DIAGRAM_EXPORT_PROVIDERS, SF_DIAGRAM_LAYOUT_PROVIDERS } from './sf-diagram.providers';

const LAYOUTS = [
  'None',
  'HierarchicalTree',
  'OrganizationalChart',
  'RadialTree',
  'MindMap',
  'ComplexHierarchicalTree',
  'Flowchart',
] as const satisfies readonly LayoutType[];

const NODES: NodeModel[] = [
  { id: 'draft', offsetX: 220, offsetY: 80, width: 130, height: 50, annotations: [{ content: 'ร่าง' }] },
  { id: 'review', offsetX: 220, offsetY: 180, width: 130, height: 50, annotations: [{ content: 'ตรวจ' }] },
  { id: 'done', offsetX: 220, offsetY: 280, width: 130, height: 50, annotations: [{ content: 'เสร็จ' }] },
];

const CONNECTORS: ConnectorModel[] = [
  { id: 'c1', sourceID: 'draft', targetID: 'review' },
  { id: 'c2', sourceID: 'review', targetID: 'done' },
];

const SYMBOLS: NodeModel[] = [
  { id: 'task', width: 90, height: 44, shape: { type: 'Basic', shape: 'Rectangle' }, annotations: [{ content: 'งาน' }] },
  { id: 'choice', width: 72, height: 72, shape: { type: 'Basic', shape: 'Diamond' }, annotations: [{ content: 'ตรวจ' }] },
];

@Component({
  selector: 'app-sf-diagram-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDiagramComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_DIAGRAM_LAYOUT_PROVIDERS, ...SF_DIAGRAM_EXPORT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-diagram
          [nodes]="nodes"
          [connectors]="connectors"
          [symbols]="symbols"
          [layout]="layout()"
          [snapping]="snapping()"
          [undoRedo]="undoRedo()"
          [showPalette]="palette()"
          [showOverview]="overview()"
          height="420px"
          motion="none"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="save()">บันทึก JSON</button>
          <button type="button" class="e-btn e-small e-outline" (click)="restore()">โหลด</button>
          <button type="button" class="e-btn e-small e-outline" (click)="undo()">ย้อนกลับ</button>
          <button type="button" class="e-btn e-small e-outline" (click)="redo()">ทำซ้ำ</button>
        </div>
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีจานสัญลักษณ์">
        <app-sf-diagram
          [nodes]="nodes"
          [connectors]="connectors"
          layout="HierarchicalTree"
          [snapping]="false"
          [undoRedo]="false"
          [showPalette]="false"
          [showOverview]="false"
          height="280px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-2-5); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfDiagramCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  private readonly diagram = viewChild(SfDiagramComponent);
  private readonly saved = signal('');
  protected readonly nodes = NODES;
  protected readonly connectors = CONNECTORS;
  protected readonly symbols = SYMBOLS;
  protected readonly note = signal('ยังไม่ได้บันทึก');
  protected readonly layout = computed(() => catalogOneOf(this.ctx, 'layout', LAYOUTS, 'HierarchicalTree'));
  protected readonly snapping = computed(() => catalogOn(this.ctx, 'snapping', true));
  protected readonly undoRedo = computed(() => catalogOn(this.ctx, 'undoRedo', true));
  protected readonly palette = computed(() => catalogOn(this.ctx, 'palette', true));
  protected readonly overview = computed(() => catalogOn(this.ctx, 'overview', true));

  protected save(): void {
    const json = this.diagram()?.save() ?? '';
    this.saved.set(json);
    this.note.set(json ? `บันทึกแล้ว ${json.length} อักขระ` : 'ว่าง');
  }

  protected restore(): void {
    const json = this.saved();
    if (!json) return;
    this.diagram()?.load(json);
    this.note.set('โหลด JSON แล้ว');
  }

  protected undo(): void {
    this.diagram()?.undo();
  }

  protected redo(): void {
    this.diagram()?.redo();
  }
}
