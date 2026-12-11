import { SF_CATALOG } from '../catalog/sf-catalog.registry';
import { SHOWCASE_DEMOS } from './demos';

/**
 * Each catalog component is embedded once in a composed showcase screen.
 * Gaps stay as muted notes on the related screen (not live Syncfusion).
 */
export const SHOWCASE_EMBEDS: Readonly<Record<string, readonly string[]>> = {
  forms: [
    'textbox',
    'smart-textarea',
    'textarea',
    'input-mask',
    'numeric',
    'radio-button',
    'checkbox',
    'toggle-switch',
    'slider',
    'color-picker',
    'speech-to-text',
    'datepicker',
    'dropdown-list',
    'multiselect',
    'smart-paste',
    'form-validation',
    'button',
    'split-button',
    'form-builder',
    'form-renderer',
  ],
  intake: [
    'splitter',
    'stepper',
    'daterangepicker',
    'datetimepicker',
    'timepicker',
    'autocomplete',
    'combobox',
    'dropdown-tree',
    'multicolumn-combobox',
    'list-box',
    'file-upload',
    'rating',
    'signature',
    'otp-input',
    'progress-button',
    'predefined-dialogs',
  ],
  grid: ['datagrid', 'query-builder', 'dropdown-menu', 'context-menu'],
  drawer: ['dialog', 'barcode', 'in-place-editor'],
  board: ['kanban', 'fab'],
  schedule: ['calendar', 'scheduler', 'button-group'],
  plan: ['tree-grid', 'gantt', 'diagram'],
  kpi: [
    'dashboard-layout',
    'sparkline',
    'bullet-chart',
    'arc-gauge',
    'circular-gauge',
    'linear-gauge',
    'progress-bar',
    'charts',
  ],
  insights: [
    'pivot-table',
    'heatmap',
    'treemap',
    'maps',
    'stock-chart',
    'range-selector',
    'chart-3d',
    'circular-chart-3d',
    'smith-chart',
    'sankey',
  ],
  workspace: [
    'appbar',
    'breadcrumb',
    'menu-bar',
    'sidebar',
    'treeview',
    'tabs',
    'carousel',
    'accordion',
    'speed-dial',
  ],
  files: ['toolbar', 'file-manager', 'image-editor'],
  editors: [
    'ribbon',
    'rich-text-editor',
    'modern-rich-text-editor',
    'markdown-editor',
    'block-editor',
    'mention',
    'inline-ai-assist',
  ],
  assist: ['chat-ui', 'ai-assistview'],
  profile: ['listview', 'avatar', 'card', 'badge', 'timeline'],
  surface: ['chips', 'tooltip', 'message', 'toast', 'skeleton'],
};

const SCREEN_IDS = new Set(SHOWCASE_DEMOS.map((demo) => demo.id));
const claimed = new Set<string>();

for (const [screen, ids] of Object.entries(SHOWCASE_EMBEDS)) {
  if (!SCREEN_IDS.has(screen)) {
    throw new Error(`Showcase embed screen "${screen}" is not in SHOWCASE_DEMOS`);
  }
  for (const id of ids) {
    if (claimed.has(id)) {
      throw new Error(`Catalog id "${id}" is embedded on more than one showcase screen`);
    }
    claimed.add(id);
  }
}

for (const entry of SF_CATALOG) {
  if (!claimed.has(entry.id)) {
    throw new Error(`Catalog id "${entry.id}" has no showcase embed — add it to SHOWCASE_EMBEDS`);
  }
}

for (const id of claimed) {
  if (!SF_CATALOG.some((entry) => entry.id === id)) {
    throw new Error(`Showcase embed "${id}" is not in SF_CATALOG`);
  }
}
