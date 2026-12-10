import {
  ComplexHierarchicalTreeService,
  DataBindingService,
  FlowchartLayoutService,
  HierarchicalTreeService,
  LayoutAnimationService,
  MindMapService,
  PrintAndExportService,
  RadialTreeService,
} from '@syncfusion/ej2-angular-diagrams';

/** Hierarchical tree layout. */
export const SF_DIAGRAM_HIERARCHY_PROVIDERS = [HierarchicalTreeService, LayoutAnimationService];

/** Organizational chart layout. Syncfusion renders it with the hierarchical-tree module. */
export const SF_DIAGRAM_ORG_PROVIDERS = [HierarchicalTreeService, DataBindingService, LayoutAnimationService];

/** Mind map layout. */
export const SF_DIAGRAM_MINDMAP_PROVIDERS = [MindMapService, LayoutAnimationService];

/** Radial tree layout. */
export const SF_DIAGRAM_RADIAL_PROVIDERS = [RadialTreeService, LayoutAnimationService];

/** Flowchart layout. */
export const SF_DIAGRAM_FLOWCHART_PROVIDERS = [FlowchartLayoutService, LayoutAnimationService];

/** Complex hierarchical tree layout. */
export const SF_DIAGRAM_COMPLEX_PROVIDERS = [ComplexHierarchicalTreeService, LayoutAnimationService];

/** Every automatic layout module. */
export const SF_DIAGRAM_LAYOUT_PROVIDERS = [
  HierarchicalTreeService,
  MindMapService,
  RadialTreeService,
  ComplexHierarchicalTreeService,
  FlowchartLayoutService,
  DataBindingService,
  LayoutAnimationService,
];

/** Image export. */
export const SF_DIAGRAM_EXPORT_PROVIDERS = [PrintAndExportService];
