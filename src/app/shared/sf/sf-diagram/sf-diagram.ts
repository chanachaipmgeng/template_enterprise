import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import {
  ConnectorModel,
  DataSourceModel,
  DiagramComponent,
  DiagramConstraints,
  DiagramModel,
  DiagramModule,
  IExportOptions,
  LayoutType,
  NodeModel,
  OverviewModule,
  SnapConstraints,
  SnappingService,
  SymbolPaletteModule,
  UndoRedoService,
} from '@syncfusion/ej2-angular-diagrams';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, chartPalette } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

let nextDiagramId = 1;

const BOUND = [
  'width',
  'height',
  'nodes',
  'connectors',
  'layout',
  'snapSettings',
  'constraints',
  'nodeDefaults',
  'connectorDefaults',
  'dataSourceSettings',
  'backgroundColor',
];

@Component({
  selector: 'app-sf-diagram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DiagramModule, SymbolPaletteModule, OverviewModule, MotionWrapperComponent],
  providers: [SnappingService, UndoRedoService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <div class="sf-diagram" [style.minHeight]="height()">
        @if (showPalette()) {
          <ejs-symbolpalette
            class="sf-diagram__palette"
            [width]="paletteWidth()"
            height="100%"
            [palettes]="palettes()"
            [symbolHeight]="48"
            [symbolWidth]="48"
            [enableSearch]="false"
          />
        }
        <div class="sf-diagram__canvas">
          <ejs-diagram
            #diagram
            [attr.id]="diagramId"
            width="100%"
            height="100%"
            [backgroundColor]="background()"
            [nodes]="resolvedNodes()"
            [connectors]="resolvedConnectors()"
            [layout]="resolvedLayout()"
            [snapSettings]="resolvedSnap()"
            [constraints]="resolvedConstraints()"
            [nodeDefaults]="nodeDefaults()"
            [connectorDefaults]="connectorDefaults()"
            [dataSourceSettings]="resolvedData()"
            (created)="onCreated()"
            (scrollChange)="zoomChange.emit(diagramRef()?.scrollSettings?.currentZoom ?? 1)"
          />
          @if (showOverview() && created()) {
            <ejs-overview class="sf-diagram__overview" [sourceID]="diagramId" width="180px" height="120px" />
          }
        </div>
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .sf-diagram { display: flex; width: 100%; min-height: 420px; }
    .sf-diagram__palette { flex: none; }
    .sf-diagram__canvas { position: relative; flex: 1; min-width: 0; }
    .sf-diagram__overview { position: absolute; right: 12px; bottom: 12px; }
  `,
})
export class SfDiagramComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly diagramRef = viewChild<DiagramComponent>('diagram');
  protected readonly diagramId = `sf-diagram-${nextDiagramId++}`;
  /** The overview looks its diagram up by id, so it mounts only after the diagram has rendered. */
  protected readonly created = signal(false);

  readonly nodes = input<readonly NodeModel[]>([]);
  readonly connectors = input<readonly ConnectorModel[]>([]);
  /** Automatic layout. The matching `SF_DIAGRAM_*_PROVIDERS` must be provided by the caller. */
  readonly layout = input<LayoutType>('None');
  readonly snapping = input(true);
  readonly undoRedo = input(true);
  readonly showPalette = input(false);
  readonly showOverview = input(false);
  readonly symbols = input<readonly NodeModel[]>([]);
  readonly paletteWidth = input('220px');
  readonly dataSource = input<readonly object[]>([]);
  readonly dataSourceSettings = input<DataSourceModel | null>(null);
  /** When set, replaces nodes and connectors after the diagram is created. */
  readonly json = input<string | null>(null);
  readonly height = input('480px');
  /** The diagram measures itself, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<DiagramModel>>({});
  /** Fires once the diagram has rendered and run its first layout. */
  readonly ready = output<void>();
  /** Fires on pan or zoom with the current zoom factor (1 = 100%). */
  readonly zoomChange = output<number>();

  protected readonly background = computed(() => this.options().backgroundColor ?? 'transparent');
  protected readonly resolvedNodes = computed(() => [...(this.options().nodes ?? this.nodes())]);
  protected readonly resolvedConnectors = computed(() => [...(this.options().connectors ?? this.connectors())]);
  protected readonly resolvedLayout = computed(() => this.options().layout ?? { type: this.layout() });
  protected readonly resolvedSnap = computed(() => this.options().snapSettings ?? {
    constraints: this.snapping() ? SnapConstraints.All : SnapConstraints.None,
  });
  protected readonly resolvedConstraints = computed(() => {
    if (this.options().constraints != null) return this.options().constraints;
    const base = DiagramConstraints.Default;
    return this.undoRedo() ? base | DiagramConstraints.UndoRedo : base & ~DiagramConstraints.UndoRedo;
  });
  protected readonly nodeDefaults = computed(() => {
    if (this.options().nodeDefaults) return this.options().nodeDefaults;
    const fill = chartPalette(this.theme.isDark())[0];
    return {
      width: 120,
      height: 48,
      style: { fill, color: '#ffffff', fontFamily: CHART_FONT, strokeColor: 'transparent' },
    };
  });
  protected readonly connectorDefaults = computed(() => this.options().connectorDefaults ?? {
    type: 'Orthogonal' as const,
    style: { strokeColor: chartPalette(this.theme.isDark())[1], strokeWidth: 1.5 },
    targetDecorator: { shape: 'Arrow' as const },
  });
  protected readonly resolvedData = computed(() => {
    if (this.options().dataSourceSettings) return this.options().dataSourceSettings;
    const settings = this.dataSourceSettings();
    if (settings) return settings;
    const rows = this.dataSource();
    if (!rows.length) return {};
    return { dataSource: [...rows], id: 'id', parentId: 'parentId' };
  });
  protected readonly palettes = computed(() => [
    {
      id: `${this.diagramId}-symbols`,
      expanded: true,
      symbols: [...this.symbols()],
      title: '',
    },
  ]);

  constructor() {
    applyUnboundSfOptions(this.diagramRef, this.options, BOUND);
    effect(() => {
      const data = this.json();
      const diagram = this.diagramRef();
      if (!data || !diagram || diagram.isDestroyed) return;
      diagram.loadDiagram(data);
    });
  }

  protected onCreated(): void {
    this.created.set(true);
    this.ready.emit();
  }

  /** The live Syncfusion diagram, for callers that drive layout, zoom or icons directly. */
  instance(): DiagramComponent | undefined {
    const diagram = this.diagramRef();
    return diagram && !diagram.isDestroyed ? diagram : undefined;
  }

  save(): string {
    return this.diagramRef()?.saveDiagram() ?? '';
  }

  load(data: string): void {
    this.diagramRef()?.loadDiagram(data);
  }

  undo(): void {
    this.diagramRef()?.undo();
  }

  redo(): void {
    this.diagramRef()?.redo();
  }

  /** Requires `SF_DIAGRAM_EXPORT_PROVIDERS`. */
  exportDiagram(options: IExportOptions): string | SVGElement | undefined {
    return this.diagramRef()?.exportDiagram(options);
  }
}
