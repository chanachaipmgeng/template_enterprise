import { type Type } from '@angular/core';

/**
 * Source of truth for the Syncfusion "All Components" menu.
 * The /catalog route, grouped menu, and demo shell read only this list.
 * Item order inside each group matches the Syncfusion menu.
 */

export const SF_CATALOG_GROUPS = [
  { id: 'smart-components', label: 'Smart Components' },
  { id: 'grids', label: 'Grids' },
  { id: 'interactive-chat', label: 'Interactive Chat' },
  { id: 'file-viewers', label: 'File Viewers & Editors' },
  { id: 'layout', label: 'Layout' },
  { id: 'data-visualization', label: 'Data Visualization' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'calendars', label: 'Calendars' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'forms', label: 'Forms' },
  { id: 'dropdowns', label: 'Dropdowns' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'notifications', label: 'Notifications' },
] as const;

export type CatalogGroupId = (typeof SF_CATALOG_GROUPS)[number]['id'];
export type CatalogStatus = 'wrapped' | 'partial' | 'missing';
export type CatalogStatusFilter = 'all' | CatalogStatus;

export interface CatalogToggleChoice {
  label: string;
  value: string;
}

interface CatalogToggleBase {
  id: string;
  /** Must also appear in the entry's `features` list. */
  feature: string;
  /**
   * When set, the demo shell writes this key on the object bound to the
   * wrapper's `options` input. Omit it when the demo binds a first-class input.
   */
  option?: string;
}

export interface CatalogBooleanToggle extends CatalogToggleBase {
  kind: 'boolean';
  defaultOn?: boolean;
  onValue?: unknown;
  offValue?: unknown;
}

export interface CatalogSelectToggle extends CatalogToggleBase {
  kind: 'select';
  choices: readonly CatalogToggleChoice[];
  defaultValue: string;
}

export type CatalogToggle = CatalogBooleanToggle | CatalogSelectToggle;
export type CatalogDemoLoader = () => Promise<Type<unknown>>;

export interface SfCatalogEntry {
  id: string;
  group: CatalogGroupId;
  label: string;
  preview: boolean;
  status: CatalogStatus;
  /** npm package name. Unverified preview packages stay flagged with `pkgVerified`. */
  pkg: string;
  pkgVerified: boolean;
  pkgNote?: string;
  /** Repo path of the thin wrapper, present only when `status` is `wrapped`. */
  wrapper?: string;
  /** Where Syncfusion is used today when there is no reusable wrapper. */
  adHoc?: string;
  features: readonly string[];
  toggles: readonly CatalogToggle[];
  usage: string;
  demo: CatalogDemoLoader;
}

export interface CatalogGroupSummary {
  id: CatalogGroupId;
  label: string;
  total: number;
  wrapped: number;
  partial: number;
  missing: number;
  preview: number;
  firstId: string;
}

export interface CatalogCounts {
  total: number;
  wrapped: number;
  partial: number;
  missing: number;
  preview: number;
  groups: number;
}

const PKG = {
  buttons: '@syncfusion/ej2-angular-buttons',
  calendars: '@syncfusion/ej2-angular-calendars',
  charts: '@syncfusion/ej2-angular-charts',
  dropdowns: '@syncfusion/ej2-angular-dropdowns',
  gantt: '@syncfusion/ej2-angular-gantt',
  grids: '@syncfusion/ej2-angular-grids',
  inputs: '@syncfusion/ej2-angular-inputs',
  kanban: '@syncfusion/ej2-angular-kanban',
  layouts: '@syncfusion/ej2-angular-layouts',
  navigations: '@syncfusion/ej2-angular-navigations',
  notifications: '@syncfusion/ej2-angular-notifications',
  popups: '@syncfusion/ej2-angular-popups',
  progressbar: '@syncfusion/ej2-angular-progressbar',
  schedule: '@syncfusion/ej2-angular-schedule',
  pivotview: '@syncfusion/ej2-angular-pivotview',
  treegrid: '@syncfusion/ej2-angular-treegrid',
  interactiveChat: '@syncfusion/ej2-angular-interactive-chat',
  inplaceEditor: '@syncfusion/ej2-angular-inplace-editor',
  richtexteditor: '@syncfusion/ej2-angular-richtexteditor',
  imageEditor: '@syncfusion/ej2-angular-image-editor',
  blockeditor: '@syncfusion/ej2-angular-blockeditor',
  lists: '@syncfusion/ej2-angular-lists',
  splitbuttons: '@syncfusion/ej2-angular-splitbuttons',
  circulargauge: '@syncfusion/ej2-angular-circulargauge',
  lineargauge: '@syncfusion/ej2-angular-lineargauge',
  diagrams: '@syncfusion/ej2-angular-diagrams',
  heatmap: '@syncfusion/ej2-angular-heatmap',
  maps: '@syncfusion/ej2-angular-maps',
  treemap: '@syncfusion/ej2-angular-treemap',
  barcode: '@syncfusion/ej2-angular-barcode-generator',
  querybuilder: '@syncfusion/ej2-angular-querybuilder',
  multicolumn: '@syncfusion/ej2-angular-multicolumn-combobox',
  ribbon: '@syncfusion/ej2-angular-ribbon',
  filemanager: '@syncfusion/ej2-angular-filemanager',
  formbuilder: '@syncfusion/ej2-angular-form-builder',
  formrenderer: '@syncfusion/ej2-angular-form-renderer',
} as const;

const placeholderDemo: CatalogDemoLoader = () =>
  import('./demos/catalog-placeholder.demo').then((m) => m.CatalogPlaceholderDemo);

const gridDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-grid/sf-grid.demo').then((m) => m.SfGridCatalogDemo);
const pivotTableDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-pivot-table/sf-pivot-table.demo').then((m) => m.SfPivotTableCatalogDemo);
const treeGridDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-tree-grid/sf-tree-grid.demo').then((m) => m.SfTreeGridCatalogDemo);
const chartDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-chart/sf-chart.demo').then((m) => m.SfChartCatalogDemo);
const chart3dDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-chart-3d/sf-chart-3d.demo').then((m) => m.SfChart3DCatalogDemo);
const circularChart3dDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-circular-chart-3d/sf-circular-chart-3d.demo').then((m) => m.SfCircularChart3DCatalogDemo);
const stockChartDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-stock-chart/sf-stock-chart.demo').then((m) => m.SfStockChartCatalogDemo);
const arcGaugeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-arc-gauge/sf-arc-gauge.demo').then((m) => m.SfArcGaugeCatalogDemo);
const circularGaugeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-circular-gauge/sf-circular-gauge.demo').then((m) => m.SfCircularGaugeCatalogDemo);
const diagramDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-diagram/sf-diagram.demo').then((m) => m.SfDiagramCatalogDemo);
const heatmapDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-heatmap/sf-heatmap.demo').then((m) => m.SfHeatMapCatalogDemo);
const linearGaugeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-linear-gauge/sf-linear-gauge.demo').then((m) => m.SfLinearGaugeCatalogDemo);
const mapsDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-maps/sf-maps.demo').then((m) => m.SfMapsCatalogDemo);
const rangeSelectorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-range-selector/sf-range-selector.demo').then((m) => m.SfRangeSelectorCatalogDemo);
const smithChartDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-smith-chart/sf-smith-chart.demo').then((m) => m.SfSmithChartCatalogDemo);
const barcodeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-barcode/sf-barcode.demo').then((m) => m.SfBarcodeCatalogDemo);
const sparklineDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-sparkline/sf-sparkline.demo').then((m) => m.SfSparklineCatalogDemo);
const treemapDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-treemap/sf-treemap.demo').then((m) => m.SfTreeMapCatalogDemo);
const bulletChartDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-bullet-chart/sf-bullet-chart.demo').then((m) => m.SfBulletChartCatalogDemo);
const kanbanDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-kanban/sf-kanban.demo').then((m) => m.SfKanbanCatalogDemo);
const sankeyDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-sankey/sf-sankey.demo').then((m) => m.SfSankeyCatalogDemo);
const scheduleDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-schedule/sf-schedule.demo').then((m) => m.SfScheduleDemo);
const calendarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-calendar/sf-calendar.demo').then((m) => m.SfCalendarDemo);
const datepickerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-datepicker/sf-datepicker.demo').then((m) => m.SfDatepickerDemo);
const dateRangePickerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-date-range-picker/sf-date-range-picker.demo').then((m) => m.SfDateRangePickerDemo);
const dateTimePickerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-date-time-picker/sf-date-time-picker.demo').then((m) => m.SfDateTimePickerDemo);
const timePickerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-time-picker/sf-time-picker.demo').then((m) => m.SfTimePickerDemo);
const ganttDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-gantt/sf-gantt.demo').then((m) => m.SfGanttDemo);
const textboxDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-textbox/sf-textbox.demo').then((m) => m.SfTextboxDemo);
const textAreaDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-textarea/sf-textarea.demo').then((m) => m.SfTextAreaDemo);
const inputMaskDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-input-mask/sf-input-mask.demo').then((m) => m.SfInputMaskDemo);
const numberDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-number/sf-number.demo').then((m) => m.SfNumberDemo);
const radioDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-radio/sf-radio.demo').then((m) => m.SfRadioDemo);
const checkboxDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-checkbox/sf-checkbox.demo').then((m) => m.SfCheckboxDemo);
const colorPickerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-color-picker/sf-color-picker.demo').then((m) => m.SfColorPickerDemo);
const fileUploadDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-file-upload/sf-file-upload.demo').then((m) => m.SfFileUploadDemo);
const sliderDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-slider/sf-slider.demo').then((m) => m.SfSliderDemo);
const switchDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-switch/sf-switch.demo').then((m) => m.SfSwitchDemo);
const signatureDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-signature/sf-signature.demo').then((m) => m.SfSignatureDemo);
const ratingDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-rating/sf-rating.demo').then((m) => m.SfRatingDemo);
const otpInputDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-otp-input/sf-otp-input.demo').then((m) => m.SfOtpInputDemo);
const speechToTextDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-speech-to-text/sf-speech-to-text.demo').then((m) => m.SfSpeechToTextDemo);
const autoCompleteDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-autocomplete/sf-autocomplete.demo').then((m) => m.SfAutoCompleteCatalogDemo);
const comboBoxDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-combobox/sf-combobox.demo').then((m) => m.SfComboBoxCatalogDemo);
const dropdownDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dropdown/sf-dropdown.demo').then((m) => m.SfDropdownCatalogDemo);
const dropdownTreeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dropdown-tree/sf-dropdown-tree.demo').then((m) => m.SfDropdownTreeCatalogDemo);
const multiselectDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-multiselect/sf-multiselect.demo').then((m) => m.SfMultiSelectCatalogDemo);
const mentionDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-mention/sf-mention.demo').then((m) => m.SfMentionCatalogDemo);
const listBoxDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-list-box/sf-list-box.demo').then((m) => m.SfListBoxCatalogDemo);
const multiColumnComboBoxDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-multicolumn-combobox/sf-multicolumn-combobox.demo').then((m) => m.SfMultiColumnComboBoxCatalogDemo);
const avatarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-avatar/sf-avatar.demo').then((m) => m.AvatarCatalogDemo);
const cardDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-card/sf-card.demo').then((m) => m.CardCatalogDemo);
const dialogDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dialog/sf-dialog.demo').then((m) => m.DialogCatalogDemo);
const predefinedDialogsDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dialog/sf-predefined-dialogs.demo').then((m) => m.PredefinedDialogsCatalogDemo);
const listViewDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-listview/sf-listview.demo').then((m) => m.ListViewCatalogDemo);
const tooltipDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-tooltip/sf-tooltip.demo').then((m) => m.TooltipCatalogDemo);
const splitterDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-splitter/sf-splitter.demo').then((m) => m.SplitterCatalogDemo);
const dashboardLayoutDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dashboard-layout/sf-dashboard-layout.demo').then((m) => m.DashboardLayoutCatalogDemo);
const timelineDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-timeline/sf-timeline.demo').then((m) => m.TimelineCatalogDemo);
const tabsDemo: CatalogDemoLoader = () => import('./demos/tabs.demo').then((m) => m.TabsCatalogDemo);
const stepperDemo: CatalogDemoLoader = () => import('./demos/stepper.demo').then((m) => m.StepperCatalogDemo);
const messageDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-message/sf-message.demo').then((m) => m.MessageCatalogDemo);
const badgeDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-badge/sf-badge.demo').then((m) => m.BadgeCatalogDemo);
const toastDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-toast/sf-toast.demo').then((m) => m.ToastCatalogDemo);
const progressBarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-progress-bar/sf-progress-bar.demo').then((m) => m.ProgressBarCatalogDemo);
const skeletonDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-skeleton/sf-skeleton.demo').then((m) => m.SkeletonCatalogDemo);
const formValidatorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-form-validator/sf-form-validator.demo').then((m) => m.SfFormValidatorDemo);
const queryBuilderDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-query-builder/sf-query-builder.demo').then((m) => m.SfQueryBuilderDemo);
const formBuilderDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-form-builder/sf-form-builder.demo').then((m) => m.SfFormBuilderDemo);
const formRendererDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-form-renderer/sf-form-renderer.demo').then((m) => m.SfFormRendererDemo);
const accordionDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-accordion/sf-accordion.demo').then((m) => m.SfAccordionCatalogDemo);
const appBarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-app-bar/sf-app-bar.demo').then((m) => m.SfAppBarCatalogDemo);
const breadcrumbDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-breadcrumb/sf-breadcrumb.demo').then((m) => m.SfBreadcrumbCatalogDemo);
const carouselDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-carousel/sf-carousel.demo').then((m) => m.SfCarouselCatalogDemo);
const contextMenuDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-context-menu/sf-context-menu.demo').then((m) => m.SfContextMenuCatalogDemo);
const menuBarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-menu-bar/sf-menu-bar.demo').then((m) => m.SfMenuBarCatalogDemo);
const sidebarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-sidebar/sf-sidebar.demo').then((m) => m.SfSidebarCatalogDemo);
const toolbarDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-toolbar/sf-toolbar.demo').then((m) => m.SfToolbarCatalogDemo);
const ribbonDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-ribbon/sf-ribbon.demo').then((m) => m.SfRibbonCatalogDemo);
const treeViewDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-tree-view/sf-tree-view.demo').then((m) => m.SfTreeViewCatalogDemo);
const fileManagerDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-file-manager/sf-file-manager.demo').then((m) => m.SfFileManagerCatalogDemo);
const buttonDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-button/sf-button.demo').then((m) => m.ButtonCatalogDemo);
const buttonGroupDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-button-group/sf-button-group.demo').then((m) => m.ButtonGroupCatalogDemo);
const dropdownMenuDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-dropdown-menu/sf-dropdown-menu.demo').then((m) => m.DropdownMenuCatalogDemo);
const progressButtonDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-progress-button/sf-progress-button.demo').then((m) => m.ProgressButtonCatalogDemo);
const splitButtonDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-split-button/sf-split-button.demo').then((m) => m.SplitButtonCatalogDemo);
const chipsDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-chips/sf-chips.demo').then((m) => m.ChipsCatalogDemo);
const fabDemo: CatalogDemoLoader = () => import('../../shared/sf/sf-fab/sf-fab.demo').then((m) => m.FabCatalogDemo);
const speedDialDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-speed-dial/sf-speed-dial.demo').then((m) => m.SpeedDialCatalogDemo);
const smartPasteDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-smart-paste/sf-smart-paste.demo').then((m) => m.SfSmartPasteDemo);
const smartTextAreaDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-smart-textarea/sf-smart-textarea.demo').then((m) => m.SfSmartTextAreaDemo);
const aiAssistViewDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-ai-assistview/sf-ai-assistview.demo').then((m) => m.SfAiAssistViewDemo);
const chatUiDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-chat-ui/sf-chat-ui.demo').then((m) => m.SfChatUiDemo);
const inlineAiAssistDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-inline-ai-assist/sf-inline-ai-assist.demo').then((m) => m.SfInlineAiAssistDemo);
const inPlaceEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-in-place-editor/sf-in-place-editor.demo').then((m) => m.InPlaceEditorCatalogDemo);
const richTextEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-rich-text-editor/sf-rich-text-editor.demo').then((m) => m.RichTextEditorCatalogDemo);
const modernRichTextEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-modern-rich-text-editor/sf-modern-rich-text-editor.demo').then((m) => m.ModernRichTextEditorCatalogDemo);
const markdownEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-markdown-editor/sf-markdown-editor.demo').then((m) => m.MarkdownEditorCatalogDemo);
const imageEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-image-editor/sf-image-editor.demo').then((m) => m.ImageEditorCatalogDemo);
const blockEditorDemo: CatalogDemoLoader = () =>
  import('../../shared/sf/sf-block-editor/sf-block-editor.demo').then((m) => m.BlockEditorCatalogDemo);

function planned(selector: string, pkg: string, extra?: string): string {
  const lines = ['// ยังไม่มี wrapper ใน shared/sf', `// package: ${pkg}`];
  if (extra) lines.push(`// ${extra}`);
  lines.push(`// <${selector}></${selector}>`);
  return lines.join('\n');
}

function flag(
  id: string,
  feature: string,
  extra?: { option?: string; defaultOn?: boolean; onValue?: unknown; offValue?: unknown },
): CatalogBooleanToggle {
  return {
    kind: 'boolean',
    id,
    feature,
    option: extra?.option,
    defaultOn: extra?.defaultOn ?? false,
    onValue: extra?.onValue,
    offValue: extra?.offValue,
  };
}

function choose(
  id: string,
  feature: string,
  choices: readonly CatalogToggleChoice[],
  defaultValue: string,
  option?: string,
): CatalogSelectToggle {
  return { kind: 'select', id, feature, choices, defaultValue, option };
}

interface CatalogEntryInit {
  id: string;
  group: CatalogGroupId;
  label: string;
  status: CatalogStatus;
  pkg: string;
  features: readonly string[];
  usage: string;
  preview?: boolean;
  pkgVerified?: boolean;
  pkgNote?: string;
  wrapper?: string;
  adHoc?: string;
  toggles?: readonly CatalogToggle[];
  demo?: CatalogDemoLoader;
}

function define(init: CatalogEntryInit): SfCatalogEntry {
  return {
    id: init.id,
    group: init.group,
    label: init.label,
    preview: init.preview ?? false,
    status: init.status,
    pkg: init.pkg,
    pkgVerified: init.pkgVerified ?? true,
    pkgNote: init.pkgNote,
    wrapper: init.wrapper,
    adHoc: init.adHoc,
    features: init.features,
    toggles: init.toggles ?? [],
    usage: init.usage,
    demo: init.demo ?? placeholderDemo,
  };
}

const SERIES_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Column', value: 'Column' },
  { label: 'Line', value: 'Line' },
  { label: 'Spline', value: 'Spline' },
  { label: 'Area', value: 'Area' },
  { label: 'Spline area', value: 'SplineArea' },
];

const VIEW_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Day', value: 'Day' },
  { label: 'Week', value: 'Week' },
  { label: 'Month', value: 'Month' },
  { label: 'Agenda', value: 'Agenda' },
];

const SEVERITY_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Normal', value: 'Normal' },
  { label: 'Info', value: 'Info' },
  { label: 'Success', value: 'Success' },
  { label: 'Warning', value: 'Warning' },
  { label: 'Error', value: 'Error' },
];

const VARIANT_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Text', value: 'Text' },
  { label: 'Outlined', value: 'Outlined' },
  { label: 'Filled', value: 'Filled' },
];

const BUTTON_VARIANT_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Primary', value: 'primary' },
  { label: 'Success', value: 'success' },
  { label: 'Info', value: 'info' },
  { label: 'Warning', value: 'warning' },
  { label: 'Danger', value: 'danger' },
  { label: 'Flat', value: 'flat' },
  { label: 'Outline', value: 'outline' },
  { label: 'Round', value: 'round' },
];

const BUTTON_SIZE_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Small', value: 'small' },
];

const BUTTON_ICON_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
  { label: 'Top', value: 'Top' },
  { label: 'Bottom', value: 'Bottom' },
];

const SPIN_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
  { label: 'Top', value: 'Top' },
  { label: 'Bottom', value: 'Bottom' },
  { label: 'Center', value: 'Center' },
];

const PROGRESS_ANIMATION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'None', value: 'None' },
  { label: 'Slide left', value: 'SlideLeft' },
  { label: 'Slide right', value: 'SlideRight' },
  { label: 'Slide up', value: 'SlideUp' },
  { label: 'Slide down', value: 'SlideDown' },
  { label: 'Zoom in', value: 'ZoomIn' },
  { label: 'Zoom out', value: 'ZoomOut' },
];

const FAB_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Bottom right', value: 'BottomRight' },
  { label: 'Bottom center', value: 'BottomCenter' },
  { label: 'Bottom left', value: 'BottomLeft' },
  { label: 'Top right', value: 'TopRight' },
  { label: 'Top left', value: 'TopLeft' },
];

const SPEED_DIAL_DIRECTION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Auto', value: 'Auto' },
  { label: 'Up', value: 'Up' },
  { label: 'Down', value: 'Down' },
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
];

const MODE_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Default', value: 'Default' },
  { label: 'Box', value: 'Box' },
  { label: 'Delimiter', value: 'Delimiter' },
  { label: 'CheckBox', value: 'CheckBox' },
];

const PRESET_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Default', value: 'default' },
  { label: 'จำนวนเต็ม', value: 'int' },
  { label: 'เปอร์เซ็นต์', value: 'percent' },
  { label: 'ทศนิยม 0.25', value: 'md' },
  { label: 'ปี พ.ศ.', value: 'yearBe' },
  { label: 'บาท', value: 'thb' },
];

const FLOAT_LABEL_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Never', value: 'Never' },
  { label: 'Auto', value: 'Auto' },
  { label: 'Always', value: 'Always' },
];

const LABEL_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'After', value: 'After' },
  { label: 'Before', value: 'Before' },
];

export const SF_CATALOG: readonly SfCatalogEntry[] = [
  define({
    id: 'smart-paste',
    group: 'smart-components',
    label: 'Smart Paste',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-smart-paste/sf-smart-paste.ts',
    features: ['AI handler', 'Field descriptions', 'Paste-to-form mapping', 'Button styling'],
    toggles: [
      flag('isPrimary', 'Button styling', { option: 'isPrimary', defaultOn: true }),
      choose('iconPosition', 'Button styling', [
        { label: 'Left', value: 'Left' },
        { label: 'Right', value: 'Right' },
      ], 'Left', 'iconPosition'),
      flag('disabled', 'Button styling', { option: 'disabled' }),
    ],
    usage: `<app-sf-smart-paste\n  [fields]="fields"\n  [aiAssistHandler]="ai.smartPasteHandler"\n  content="วางอัจฉริยะ"\n  [options]="{ isPrimary: true, iconPosition: 'Left' }"\n/>\n// fields[].description ถูกเขียนลง data-smartpaste-description\n// ผลลัพธ์เป็นบรรทัด FIELD name^^^value`,
    demo: smartPasteDemo,
  }),
  define({
    id: 'smart-textarea',
    group: 'smart-components',
    label: 'Smart TextArea',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-smart-textarea/sf-smart-textarea.ts',
    features: ['userRole', 'userPhrases', 'AI suggestion handler', 'Suggestion popup', 'Float label'],
    toggles: [
      choose('showSuggestionOnPopup', 'Suggestion popup', [
        { label: 'None', value: 'None' },
        { label: 'Enable', value: 'Enable' },
        { label: 'Disable', value: 'Disable' },
      ], 'None', 'showSuggestionOnPopup'),
      choose('floatLabelType', 'Float label', [
        { label: 'Auto', value: 'Auto' },
        { label: 'Always', value: 'Always' },
        { label: 'Never', value: 'Never' },
      ], 'Auto', 'floatLabelType'),
    ],
    usage: `<app-sf-smart-textarea\n  [userRole]="role"\n  [userPhrases]="phrases"\n  [aiSuggestionHandler]="ai.smartSuggestHandler"\n  placeholder="บันทึก"\n  [options]="{ showSuggestionOnPopup: 'None', floatLabelType: 'Auto' }"\n/>\n// ผลลัพธ์ของ handler ต้องขึ้นต้นด้วย OK:[`,
    demo: smartTextAreaDemo,
  }),

  define({
    id: 'datagrid',
    group: 'grids',
    label: 'DataGrid',
    status: 'wrapped',
    pkg: PKG.grids,
    wrapper: 'src/app/shared/sf/sf-grid/sf-grid.ts',
    features: [
      'Paging',
      'Sorting',
      'Search',
      'Resize',
      'Column chooser',
      'Excel export',
      'CSV export',
      'Freeze',
      'Toolbar',
      'Cell types',
      'Templates',
      'Editing',
      'Grouping',
      'Aggregates',
      'Detail templates',
      'Row templates',
      'Virtual scroll',
      'Infinite scroll',
      'PDF export',
      'Clipboard',
      'Row drag-drop',
      'Context menu',
      'Checkbox selection',
    ],
    toggles: [
      flag('paging', 'Paging', { option: 'paging', defaultOn: true }),
      flag('sorting', 'Sorting', { option: 'sorting', defaultOn: true }),
      flag('search', 'Search', { option: 'search', defaultOn: true }),
      flag('resizable', 'Resize', { option: 'resizable', defaultOn: true }),
      flag('columnChooser', 'Column chooser', { option: 'columnChooser' }),
      flag('excelExport', 'Excel export', { option: 'excelExport' }),
      flag('csvExport', 'CSV export', { option: 'csvExport' }),
      choose('editMode', 'Editing', [
        { label: 'Off', value: 'None' },
        { label: 'Inline', value: 'Normal' },
        { label: 'Dialog', value: 'Dialog' },
        { label: 'Batch', value: 'Batch' },
      ], 'None', 'editMode'),
      flag('grouping', 'Grouping', { option: 'grouping' }),
      flag('aggregates', 'Aggregates', { option: 'aggregates' }),
      flag('detailTemplate', 'Detail templates', { option: 'detailTemplate' }),
      flag('rowTemplate', 'Row templates', { option: 'rowTemplate' }),
      flag('virtualScroll', 'Virtual scroll', { option: 'virtualScroll' }),
      flag('infiniteScroll', 'Infinite scroll', { option: 'infiniteScroll' }),
      flag('pdfExport', 'PDF export', { option: 'pdfExport' }),
      flag('clipboard', 'Clipboard', { option: 'clipboard' }),
      flag('rowDragDrop', 'Row drag-drop', { option: 'rowDragDrop' }),
      flag('contextMenu', 'Context menu', { option: 'contextMenu' }),
      flag('checkboxSelection', 'Checkbox selection', { option: 'checkboxSelection' }),
    ],
    usage: `<app-sf-grid\n  [data]="rows"\n  [columns]="columns"\n  [rowTemplate]="rowTpl"\n  [options]="{ paging: true, sorting: true, search: true, resizable: true }"\n/>\n// options เพิ่ม: editMode, grouping, aggregates, detailTemplate, rowTemplate,\n// virtualScroll, infiniteScroll, pdfExport, clipboard, rowDragDrop, contextMenu, checkboxSelection\n// แต่ละอย่างต้องลงทะเบียน provider ของฟีเจอร์นั้น ยกเว้น clipboard`,
    demo: gridDemo,
  }),
  define({
    id: 'pivot-table',
    group: 'grids',
    label: 'Pivot Table',
    status: 'wrapped',
    pkg: PKG.pivotview,
    wrapper: 'src/app/shared/sf/sf-pivot-table/sf-pivot-table.ts',
    features: [
      'Data source settings',
      'Field list',
      'Grouping bar',
      'Calculated fields',
      'Conditional formatting',
      'Drill down',
      'Virtual scroll',
      'Chart view',
      'Excel and PDF export',
    ],
    toggles: [
      flag('showFieldList', 'Field list', { option: 'showFieldList' }),
      flag('showGroupingBar', 'Grouping bar', { option: 'showGroupingBar' }),
      flag('allowCalculatedField', 'Calculated fields', { option: 'allowCalculatedField' }),
      flag('allowConditionalFormatting', 'Conditional formatting', { option: 'allowConditionalFormatting' }),
      flag('allowDrillThrough', 'Drill down', { option: 'allowDrillThrough' }),
      flag('virtualScroll', 'Virtual scroll', { option: 'virtualScroll' }),
      choose('view', 'Chart view', [
        { label: 'Table', value: 'Table' },
        { label: 'Chart', value: 'Chart' },
        { label: 'Both', value: 'Both' },
      ], 'Table', 'view'),
      flag('excelExport', 'Excel and PDF export', { option: 'excelExport' }),
      flag('pdfExport', 'Excel and PDF export', { option: 'pdfExport' }),
    ],
    usage: `<app-sf-pivot-table\n  [dataSourceSettings]="settings"\n  [options]="{ showFieldList: true, showGroupingBar: true, view: 'Table' }"\n/>\n// chart view ต้องลงทะเบียน SF_PIVOT_CHART_PROVIDERS\n// excelExport / pdfExport ต้องมี SF_PIVOT_TOOLBAR_PROVIDERS ด้วย`,
    demo: pivotTableDemo,
  }),
  define({
    id: 'tree-grid',
    group: 'grids',
    label: 'Tree Grid',
    status: 'wrapped',
    pkg: PKG.treegrid,
    wrapper: 'src/app/shared/sf/sf-tree-grid/sf-tree-grid.ts',
    features: [
      'Child mapping',
      'Self-referential data',
      'Expand and collapse',
      'Sort',
      'Filter',
      'Paging',
      'Editing',
      'Row drag-drop',
      'Aggregates',
      'Frozen columns',
      'Virtualization',
      'Export',
    ],
    toggles: [
      choose('dataMode', 'Self-referential data', [
        { label: 'Child', value: 'child' },
        { label: 'Self', value: 'self' },
      ], 'child', 'dataMode'),
      flag('collapsed', 'Expand and collapse', { option: 'collapsed' }),
      flag('sorting', 'Sort', { option: 'sorting', defaultOn: true }),
      flag('filtering', 'Filter', { option: 'filtering' }),
      flag('paging', 'Paging', { option: 'paging', defaultOn: true }),
      choose('editMode', 'Editing', [
        { label: 'Off', value: 'None' },
        { label: 'Cell', value: 'Cell' },
        { label: 'Row', value: 'Row' },
        { label: 'Dialog', value: 'Dialog' },
        { label: 'Batch', value: 'Batch' },
      ], 'None', 'editMode'),
      flag('rowDragDrop', 'Row drag-drop', { option: 'rowDragDrop' }),
      flag('aggregates', 'Aggregates', { option: 'aggregates' }),
      flag('frozenColumns', 'Frozen columns', { option: 'frozenColumns', onValue: 1, offValue: 0 }),
      flag('virtualScroll', 'Virtualization', { option: 'virtualScroll' }),
      flag('excelExport', 'Export', { option: 'excelExport' }),
      flag('pdfExport', 'Export', { option: 'pdfExport' }),
    ],
    usage: `<app-sf-tree-grid\n  [data]="rows"\n  [columns]="columns"\n  [options]="{ dataMode: 'child', childMapping: 'children', sorting: true, paging: true }"\n/>\n// dataMode: 'self' ใช้ idMapping และ parentIdMapping\n// edit, row drag, aggregates, freeze, virtual scroll และ export ต้องลงทะเบียน provider ของฟีเจอร์นั้น`,
    demo: treeGridDemo,
  }),

  define({
    id: 'ai-assistview',
    group: 'interactive-chat',
    label: 'AI AssistView',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    wrapper: 'src/app/shared/sf/sf-ai-assistview/sf-ai-assistview.ts',
    features: ['Prompts', 'Prompt suggestions', 'Streaming response', 'Toolbar', 'Custom views', 'Attachments', 'Templates'],
    toggles: [
      flag('toolbar', 'Toolbar'),
      flag('views', 'Custom views'),
      flag('attachments', 'Attachments', { option: 'enableAttachments' }),
      flag('templates', 'Templates'),
    ],
    usage: `<app-sf-ai-assistview\n  [promptSuggestions]="suggestions"\n  [assist]="(prompt) => ai.stream(prompt)"\n  [enableAttachments]="false"\n/>\n// แต่ละ chunk ถูกส่งด้วย addPromptResponse(chunk.text, chunk.final)`,
    demo: aiAssistViewDemo,
  }),
  define({
    id: 'chat-ui',
    group: 'interactive-chat',
    label: 'Chat UI',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    wrapper: 'src/app/shared/sf/sf-chat-ui/sf-chat-ui.ts',
    features: ['User', 'Messages', 'Typing indicator', 'Timestamps', 'Message toolbar', 'Load on demand', 'Mention', 'Attachments'],
    toggles: [
      flag('typing', 'Typing indicator'),
      flag('showTimeStamp', 'Timestamps', { option: 'showTimeStamp', defaultOn: true }),
      flag('loadOnDemand', 'Load on demand', { option: 'loadOnDemand' }),
      flag('mention', 'Mention', { defaultOn: true }),
      flag('enableAttachments', 'Attachments', { option: 'enableAttachments' }),
    ],
    usage: `<app-sf-chat-ui\n  [user]="me"\n  [messages]="messages"\n  headerText="แชททีม"\n  [showTimeStamp]="true"\n  [typingUsers]="typing"\n  [mentionUsers]="people"\n  [loadOnDemand]="false"\n  [enableAttachments]="false"\n  (messageSend)="onSend($event)"\n/>`,
    demo: chatUiDemo,
  }),
  define({
    id: 'inline-ai-assist',
    group: 'interactive-chat',
    label: 'Inline AI Assist',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    pkgVerified: false,
    pkgNote: 'ไม่มี Inline AI Assist ใน interactive-chat 32.2.9 — SfInlineAiAssistComponent เป็นตัวแทนในเครื่อง ไม่ใช่คอมโพเนนต์ของ Syncfusion',
    wrapper: 'src/app/shared/sf/sf-inline-ai-assist/sf-inline-ai-assist.ts',
    features: ['Target anchoring', 'Prompt popup', 'Command items', 'Response items', 'Streaming'],
    usage: `// ตัวแทนในเครื่อง: interactive-chat 32.2.9 ไม่มี Inline AI Assist\n<app-sf-inline-ai-assist target="#note" [commands]="commands" />\n// สตรีมใช้ SfAiMockService.stream แบบเดียวกับ AI AssistView`,
    demo: inlineAiAssistDemo,
  }),

  define({
    id: 'in-place-editor',
    group: 'file-viewers',
    label: 'In-place Editor',
    status: 'wrapped',
    pkg: PKG.inplaceEditor,
    wrapper: 'src/app/shared/sf/sf-in-place-editor/sf-in-place-editor.ts',
    features: ['Inline and popup mode', 'editableOn', 'Editor type', 'Validation rules', 'actionOnBlur', 'Save and cancel'],
    toggles: [
      choose('mode', 'Inline and popup mode', [
        { label: 'Popup', value: 'Popup' },
        { label: 'Inline', value: 'Inline' },
      ], 'Popup', 'mode'),
      choose('editableOn', 'editableOn', [
        { label: 'Click', value: 'Click' },
        { label: 'Double click', value: 'DblClick' },
        { label: 'Edit icon', value: 'EditIconClick' },
      ], 'Click', 'editableOn'),
      choose('type', 'Editor type', [
        { label: 'Text', value: 'Text' },
        { label: 'Numeric', value: 'Numeric' },
        { label: 'Date', value: 'Date' },
        { label: 'DropDownList', value: 'DropDownList' },
        { label: 'MultiSelect', value: 'MultiSelect' },
        { label: 'RTE', value: 'RTE' },
      ], 'Text', 'type'),
      choose('actionOnBlur', 'actionOnBlur', [
        { label: 'Submit', value: 'Submit' },
        { label: 'Cancel', value: 'Cancel' },
        { label: 'Ignore', value: 'Ignore' },
      ], 'Submit', 'actionOnBlur'),
      flag('validation', 'Validation rules', { defaultOn: true }),
    ],
    usage: `<app-sf-in-place-editor\n  [value]="note()"\n  [options]="{ mode: 'Popup', editableOn: 'Click', type: 'Text', actionOnBlur: 'Submit' }"\n  (valueChange)="note.set($event)"\n  (saved)="onSave($event)"\n/>`,
    demo: inPlaceEditorDemo,
  }),
  define({
    id: 'rich-text-editor',
    group: 'file-viewers',
    label: 'Rich Text Editor',
    status: 'wrapped',
    pkg: PKG.richtexteditor,
    wrapper: 'src/app/shared/sf/sf-rich-text-editor/sf-rich-text-editor.ts',
    features: [
      'Toolbar presets',
      'Image table link media',
      'Paste cleanup',
      'Source view',
      'Character count',
      'Quick toolbar',
      'Mentions',
      'HTML sanitization',
    ],
    toggles: [
      choose('toolbar', 'Toolbar presets', [
        { label: 'Full', value: 'full' },
        { label: 'Basic', value: 'basic' },
      ], 'full'),
      flag('media', 'Image table link media', { defaultOn: true }),
      flag('source', 'Source view', { defaultOn: true }),
      flag('mentions', 'Mentions', { defaultOn: true }),
      flag('pasteCleanupSettings', 'Paste cleanup', {
        option: 'pasteCleanupSettings',
        defaultOn: true,
        onValue: { prompt: false, plainText: false, keepFormat: false, deniedTags: ['script', 'style'] },
        offValue: { prompt: false, plainText: false, keepFormat: true, deniedTags: [] },
      }),
      flag('showCharCount', 'Character count', { option: 'showCharCount', defaultOn: true }),
      flag('quickToolbarSettings', 'Quick toolbar', {
        option: 'quickToolbarSettings',
        defaultOn: true,
        onValue: { enable: true },
        offValue: { enable: false },
      }),
      flag('enableHtmlSanitizer', 'HTML sanitization', { option: 'enableHtmlSanitizer', defaultOn: true }),
    ],
    usage: `<app-sf-rich-text-editor\n  [value]="html()"\n  preset="full"\n  [mentions]="people"\n  [options]="{ showCharCount: true, enableHtmlSanitizer: true, quickToolbarSettings: { enable: true } }"\n  (valueChange)="html.set($event)"\n/>`,
    demo: richTextEditorDemo,
  }),
  define({
    id: 'modern-rich-text-editor',
    group: 'file-viewers',
    label: 'Modern Rich Text Editor',
    status: 'wrapped',
    preview: true,
    pkg: PKG.richtexteditor,
    pkgVerified: false,
    pkgNote: 'richtexteditor 32.2.9 ไม่มี Modern Rich Text Editor selector มีเพียง ejs-richtexteditor ตัวห่อเรนเดอร์เฉพาะเมื่อ SF_PREVIEW_ENABLED',
    wrapper: 'src/app/shared/sf/sf-modern-rich-text-editor/sf-modern-rich-text-editor.ts',
    features: ['Value', 'Toolbar items', 'Placeholder'],
    usage: `// 32.2.9 ไม่มี Modern RTE selector — เรนเดอร์เฉพาะเมื่อ SF_PREVIEW_ENABLED\n<app-sf-modern-rich-text-editor\n  [value]="draft"\n  placeholder="พิมพ์บันทึก"\n  [toolbarItems]="['Bold', 'Italic', 'Underline']"\n/>`,
    demo: modernRichTextEditorDemo,
  }),
  define({
    id: 'markdown-editor',
    group: 'file-viewers',
    label: 'Markdown Editor',
    status: 'wrapped',
    pkg: PKG.richtexteditor,
    wrapper: 'src/app/shared/sf/sf-markdown-editor/sf-markdown-editor.ts',
    features: ['Markdown toolbar', 'Split preview', 'Formatter', 'Table and image insert'],
    toggles: [
      choose('toolbar', 'Markdown toolbar', [
        { label: 'Standard', value: 'standard' },
        { label: 'Compact', value: 'compact' },
      ], 'standard'),
      flag('split', 'Split preview', { defaultOn: true }),
      flag('insert', 'Table and image insert', { defaultOn: true }),
    ],
    usage: `<app-sf-markdown-editor\n  [value]="markdown()"\n  [splitPreview]="true"\n  placeholder="เขียนมาร์กดาวน์"\n  (valueChange)="markdown.set($event)"\n/>`,
    demo: markdownEditorDemo,
  }),
  define({
    id: 'image-editor',
    group: 'file-viewers',
    label: 'Image Editor',
    status: 'wrapped',
    pkg: PKG.imageEditor,
    wrapper: 'src/app/shared/sf/sf-image-editor/sf-image-editor.ts',
    features: ['Crop', 'Rotate and flip', 'Filters', 'Fine tune', 'Annotations', 'Undo and redo', 'Zoom', 'Export'],
    toggles: [
      flag('crop', 'Crop', { defaultOn: true }),
      flag('transform', 'Rotate and flip', { defaultOn: true }),
      flag('finetune', 'Fine tune', { defaultOn: true }),
      flag('filters', 'Filters', { defaultOn: true }),
      flag('annotations', 'Annotations', { defaultOn: true }),
      flag('zoom', 'Zoom', { defaultOn: true }),
      flag('undo', 'Undo and redo', { defaultOn: true }),
      flag('export', 'Export', { defaultOn: true }),
    ],
    usage: `<app-sf-image-editor [src]="image" [allowUndoRedo]="true" (exported)="onExport($event)" />`,
    demo: imageEditorDemo,
  }),
  define({
    id: 'block-editor',
    group: 'file-viewers',
    label: 'Block Editor',
    status: 'wrapped',
    pkg: PKG.blockeditor,
    wrapper: 'src/app/shared/sf/sf-block-editor/sf-block-editor.ts',
    features: ['Block types', 'Slash commands', 'Drag reorder', 'JSON content'],
    toggles: [
      choose('sample', 'Block types', [
        { label: 'All', value: 'all' },
        { label: 'Checklist', value: 'checklist' },
      ], 'all'),
      choose('commands', 'Slash commands', [
        { label: 'Built-in', value: 'built-in' },
        { label: 'Core', value: 'core' },
      ], 'built-in'),
      flag('drag', 'Drag reorder', { defaultOn: true }),
      flag('json', 'JSON content', { defaultOn: true }),
    ],
    usage: `<app-sf-block-editor [blocks]="blocks" [dragReorder]="true" (blocksChange)="onBlocks($event)" />`,
    demo: blockEditorDemo,
  }),

  define({
    id: 'avatar',
    group: 'layout',
    label: 'Avatar',
    status: 'wrapped',
    pkg: PKG.layouts,
    wrapper: 'src/app/shared/sf/sf-avatar/sf-avatar.ts',
    features: ['Size', 'Circle and square', 'Image', 'Initials', 'Icon', 'Badge overlay'],
    toggles: [
      choose('size', 'Size', [
        { label: 'XSmall', value: 'xsmall' },
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
        { label: 'XLarge', value: 'xlarge' },
      ], 'medium'),
      choose('shape', 'Circle and square', [
        { label: 'Square', value: 'square' },
        { label: 'Circle', value: 'circle' },
      ], 'square'),
    ],
    usage: `// app-person-avatar ไม่ได้เรียกตัวห่อนี้\n<app-sf-avatar size="medium" shape="circle" initials="มศ" [badge]="{ dot: true, tone: 'success' }" />`,
    demo: avatarDemo,
  }),
  define({
    id: 'card',
    group: 'layout',
    label: 'Card',
    status: 'wrapped',
    pkg: PKG.layouts,
    wrapper: 'src/app/shared/sf/sf-card/sf-card.ts',
    features: ['Header', 'Title and subtitle', 'Image', 'Actions', 'Horizontal layout'],
    toggles: [flag('horizontal', 'Horizontal layout')],
    usage: `<app-sf-card title="หัวข้อ" subtitle="คำบรรยาย" [horizontal]="false">\n  เนื้อหา\n</app-sf-card>\n// section-card, profile-card และ kpi-stat ยังใช้มาร์กอัปของตัวเอง`,
    demo: cardDemo,
  }),
  define({
    id: 'dialog',
    group: 'layout',
    label: 'Dialog',
    status: 'wrapped',
    pkg: PKG.popups,
    wrapper: 'src/app/shared/sf/sf-dialog/sf-dialog.ts',
    features: [
      'Header',
      'Width',
      'Visible',
      'Closed',
      'Modal',
      'Close on escape',
      'Buttons model',
      'Modal toggle',
      'Draggable',
      'Resizable',
      'Position',
      'Footer template',
      'Fullscreen',
      'Close icon',
    ],
    toggles: [
      flag('modal', 'Modal', { defaultOn: true }),
      flag('closeOnEscape', 'Close on escape', { defaultOn: true }),
      flag('showCloseIcon', 'Close icon', { defaultOn: true }),
      flag('draggable', 'Draggable'),
      flag('resizable', 'Resizable'),
      flag('fullscreen', 'Fullscreen'),
      flag('fullscreenOnMobile', 'Fullscreen'),
    ],
    usage: `<app-sf-dialog\n  header="หัวข้อ"\n  width="420px"\n  [visible]="open()"\n  [modal]="true"\n  [closeOnEscape]="true"\n  [draggable]="false"\n  [resizable]="false"\n  [fullscreenOnMobile]="false"\n  [buttons]="buttons"\n  (closed)="open.set(false)"\n>\n  เนื้อหา\n</app-sf-dialog>`,
    demo: dialogDemo,
  }),
  define({
    id: 'predefined-dialogs',
    group: 'layout',
    label: 'Predefined Dialogs',
    status: 'wrapped',
    pkg: PKG.popups,
    wrapper: 'src/app/shared/sf/sf-dialog/sf-dialog.service.ts',
    features: ['Alert', 'Confirm', 'Prompt', 'Promise result', 'Thai labels'],
    usage: `// inject(SfDialogService)\nconst ok = await dialogs.confirm('ลบรายการนี้?');\nconst name = await dialogs.prompt('ชื่อรายการ');\nawait dialogs.alert('บันทึกแล้ว');`,
    demo: predefinedDialogsDemo,
  }),
  define({
    id: 'listview',
    group: 'layout',
    label: 'ListView',
    status: 'wrapped',
    pkg: PKG.lists,
    wrapper: 'src/app/shared/sf/sf-listview/sf-listview.ts',
    features: ['Grouping', 'Checkbox', 'Nested navigation', 'Virtualization', 'Templates', 'Header', 'Sort order'],
    toggles: [
      flag('group', 'Grouping', { defaultOn: true }),
      choose('sortOrder', 'Sort order', [
        { label: 'None', value: 'None' },
        { label: 'Ascending', value: 'Ascending' },
        { label: 'Descending', value: 'Descending' },
      ], 'None'),
      flag('virtualization', 'Virtualization'),
    ],
    usage: `<app-sf-listview\n  [items]="items"\n  [showHeader]="true"\n  headerTitle="รายการ"\n  [showCheckBox]="false"\n  [group]="false"\n  sortOrder="None"\n/>\n// virtualization ต้องลงทะเบียน SF_LISTVIEW_VIRTUAL_PROVIDERS และกำหนด height`,
    demo: listViewDemo,
  }),
  define({
    id: 'tooltip',
    group: 'layout',
    label: 'Tooltip',
    status: 'wrapped',
    pkg: PKG.popups,
    wrapper: 'src/app/shared/sf/sf-tooltip/sf-tooltip.ts',
    features: [
      'Content',
      'Position',
      'Stretch and fill',
      'Opens on',
      'Template content',
      'Sticky',
      'Follow cursor',
      'Delays',
      'Size',
      'Target selector',
    ],
    toggles: [
      choose('position', 'Position', [
        { label: 'Top', value: 'TopCenter' },
        { label: 'Bottom', value: 'BottomCenter' },
        { label: 'Left', value: 'LeftCenter' },
        { label: 'Right', value: 'RightCenter' },
      ], 'BottomCenter'),
      choose('opensOn', 'Opens on', [
        { label: 'Auto', value: 'Auto' },
        { label: 'Hover', value: 'Hover' },
        { label: 'Click', value: 'Click' },
        { label: 'Focus', value: 'Focus' },
        { label: 'Custom', value: 'Custom' },
      ], 'Hover'),
      flag('sticky', 'Sticky'),
      flag('followCursor', 'Follow cursor'),
    ],
    usage: `<app-sf-tooltip\n  content="คำอธิบาย"\n  position="BottomCenter"\n  opensOn="Hover"\n  [sticky]="false"\n  [followCursor]="false"\n  [openDelay]="180"\n  [closeDelay]="0"\n>\n  <button type="button">ชี้ที่นี่</button>\n</app-sf-tooltip>`,
    demo: tooltipDemo,
  }),
  define({
    id: 'splitter',
    group: 'layout',
    label: 'Splitter',
    status: 'wrapped',
    pkg: PKG.layouts,
    wrapper: 'src/app/shared/sf/sf-splitter/sf-splitter.ts',
    features: ['Orientation', 'Two panes', 'Min sizes', 'N panes', 'Collapsible panes', 'Nested splitters', 'Resize events'],
    toggles: [
      choose('orientation', 'Orientation', [
        { label: 'Horizontal', value: 'Horizontal' },
        { label: 'Vertical', value: 'Vertical' },
      ], 'Horizontal'),
    ],
    usage: `<app-sf-splitter height="280px" orientation="Horizontal">\n  <div master>รายการ</div>\n  <div detail>รายละเอียด</div>\n</app-sf-splitter>\n// N panes: ส่ง [panes] หรือ options.paneSettings รวมแผงที่พับได้\n// ซ้อน app-sf-splitter ในแม่แบบแผงหรือช่อง master/detail`,
    demo: splitterDemo,
  }),
  define({
    id: 'dashboard-layout',
    group: 'layout',
    label: 'Dashboard Layout',
    status: 'wrapped',
    pkg: PKG.layouts,
    wrapper: 'src/app/shared/sf/sf-dashboard-layout/sf-dashboard-layout.ts',
    features: ['Panels', 'Columns', 'Cell spacing', 'Drag', 'Resize', 'Floating', 'Serialized layout'],
    usage: `<app-sf-dashboard-layout\n  [panels]="panels"\n  [columns]="6"\n  [cellSpacing]="[8, 8]"\n  [allowDragging]="true"\n  [allowResizing]="true"\n  [allowFloating]="true"\n  (layoutChange)="onLayout($event)"\n/>`,
    demo: dashboardLayoutDemo,
  }),
  define({
    id: 'timeline',
    group: 'layout',
    label: 'Timeline',
    status: 'wrapped',
    pkg: PKG.layouts,
    wrapper: 'src/app/shared/sf/sf-timeline/sf-timeline.ts',
    features: ['Items', 'Orientation', 'Align', 'Reverse', 'Dot template', 'Content template'],
    toggles: [
      choose('orientation', 'Orientation', [
        { label: 'Vertical', value: 'Vertical' },
        { label: 'Horizontal', value: 'Horizontal' },
      ], 'Vertical'),
      choose('align', 'Align', [
        { label: 'Before', value: 'Before' },
        { label: 'After', value: 'After' },
        { label: 'Alternate', value: 'Alternate' },
        { label: 'Alternate reverse', value: 'AlternateReverse' },
      ], 'After'),
      flag('reverse', 'Reverse'),
    ],
    usage: `<app-sf-timeline [items]="items" orientation="Vertical" align="After" [reverse]="false" />`,
    demo: timelineDemo,
  }),

  define({
    id: 'charts',
    group: 'data-visualization',
    label: 'Charts',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-chart/sf-chart.ts',
    features: [
      'Series type',
      'Legend',
      'Tooltip',
      'Category axis',
      'Theme aware',
      'Bar',
      'Stacked',
      'Range',
      'Scatter',
      'Bubble',
      'Candle',
      'Pie and donut',
      'Zoom and pan',
      'Crosshair',
      'Data labels',
      'Annotations',
      'Export',
    ],
    toggles: [
      choose('seriesType', 'Series type', SERIES_CHOICES, 'Column'),
      flag('legend', 'Legend', {
        option: 'legend',
        defaultOn: true,
        onValue: { visible: true, position: 'Top' },
        offValue: { visible: false },
      }),
      flag('tooltip', 'Tooltip', {
        option: 'tooltip',
        defaultOn: true,
        onValue: { enable: true, shared: true },
        offValue: { enable: false },
      }),
    ],
    usage: `<app-sf-chart\n  [series]="[{ type: 'Column', dataSource: rows, xName: 'x', yName: 'y', name: 'จำนวน' }]"\n  [options]="{ legend: { visible: true }, tooltip: { enable: true } }"\n/>`,
    demo: chartDemo,
  }),
  define({
    id: 'chart-3d',
    group: 'data-visualization',
    label: '3D Chart',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-chart-3d/sf-chart-3d.ts',
    features: ['Column bar stacked', 'Rotation', 'Tilt', 'Depth', 'Legend', 'Tooltip', 'Data labels', 'Export'],
    usage: `<app-sf-chart-3d\n  [series]="[{ type: 'Column', dataSource: rows, xName: 'x', yName: 'y', name: 'จำนวน' }]"\n  [rotation]="7"\n  [tilt]="10"\n  [depth]="100"\n/>`,
    demo: chart3dDemo,
  }),
  define({
    id: 'circular-chart-3d',
    group: 'data-visualization',
    label: '3D Circular Chart',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-circular-chart-3d/sf-circular-chart-3d.ts',
    features: ['Pie and donut', 'Explode', 'Tilt and rotation', 'Data labels', 'Legend'],
    usage: `<app-sf-circular-chart-3d [data]="points" [innerRadius]="'40%'" [explode]="false" [tilt]="0" />`,
    demo: circularChart3dDemo,
  }),
  define({
    id: 'stock-chart',
    group: 'data-visualization',
    label: 'Stock Chart',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-stock-chart/sf-stock-chart.ts',
    features: ['Candle OHLC line', 'Period selector', 'Range navigator', 'Indicators', 'Trendlines', 'Crosshair'],
    usage: `<app-sf-stock-chart [series]="series" [periodSelector]="true" [rangeNavigator]="true" [crosshair]="true" />`,
    demo: stockChartDemo,
  }),
  define({
    id: 'arc-gauge',
    group: 'data-visualization',
    label: 'Arc Gauge',
    status: 'wrapped',
    pkg: PKG.circulargauge,
    wrapper: 'src/app/shared/sf/sf-arc-gauge/sf-arc-gauge.ts',
    features: ['Value', 'Range bands', 'Start and end angle', 'Center label', 'Animation'],
    usage: `<app-sf-arc-gauge [value]="72" [ranges]="ranges" [startAngle]="200" [endAngle]="160" centerLabel="72" />`,
    demo: arcGaugeDemo,
  }),
  define({
    id: 'circular-gauge',
    group: 'data-visualization',
    label: 'Circular Gauge',
    status: 'wrapped',
    pkg: PKG.circulargauge,
    wrapper: 'src/app/shared/sf/sf-circular-gauge/sf-circular-gauge.ts',
    features: ['Axes', 'Ranges', 'Needle marker range bar', 'Annotations', 'Drag pointer', 'Legend'],
    usage: `<app-sf-circular-gauge [value]="72" pointerType="Needle" [ranges]="ranges" [dragPointer]="false" />`,
    demo: circularGaugeDemo,
  }),
  define({
    id: 'diagram',
    group: 'data-visualization',
    label: 'Diagram',
    status: 'wrapped',
    pkg: PKG.diagrams,
    wrapper: 'src/app/shared/sf/sf-diagram/sf-diagram.ts',
    features: ['Nodes and connectors', 'Symbol palette', 'Layouts', 'Snapping', 'Undo and redo', 'Overview', 'JSON save and load'],
    usage: `<app-sf-diagram [nodes]="nodes" [connectors]="connectors" layout="OrganizationalChart" [snapping]="true" />`,
    demo: diagramDemo,
  }),
  define({
    id: 'heatmap',
    group: 'data-visualization',
    label: 'HeatMap Chart',
    status: 'wrapped',
    pkg: PKG.heatmap,
    wrapper: 'src/app/shared/sf/sf-heatmap/sf-heatmap.ts',
    features: ['Axes', 'Palette', 'Cell labels', 'Legend', 'Tooltip', 'Bubble cell', 'Selection'],
    usage: `<app-sf-heatmap [data]="cells" [xLabels]="xLabels" [yLabels]="yLabels" cellType="Rect" [tooltip]="true" />`,
    demo: heatmapDemo,
  }),
  define({
    id: 'linear-gauge',
    group: 'data-visualization',
    label: 'Linear Gauge',
    status: 'wrapped',
    pkg: PKG.lineargauge,
    wrapper: 'src/app/shared/sf/sf-linear-gauge/sf-linear-gauge.ts',
    features: ['Orientation', 'Axes', 'Ranges', 'Bar and marker pointers', 'Annotations', 'Drag pointer'],
    usage: `<app-sf-linear-gauge [value]="40" orientation="Horizontal" pointerType="Bar" [ranges]="ranges" />`,
    demo: linearGaugeDemo,
  }),
  define({
    id: 'maps',
    group: 'data-visualization',
    label: 'Maps',
    status: 'wrapped',
    pkg: PKG.maps,
    wrapper: 'src/app/shared/sf/sf-maps/sf-maps.ts',
    features: ['Shape layers', 'Markers', 'Bubbles', 'Color mapping', 'Zoom and pan', 'Legend', 'Tooltip'],
    usage: `// เดโมใช้ GeoJSON จังหวัดไทยแบบจำลอง\n<app-sf-maps [shapeData]="geo" shapePropertyPath="name" [markers]="markers" [zoom]="true" />`,
    demo: mapsDemo,
  }),
  define({
    id: 'range-selector',
    group: 'data-visualization',
    label: 'Range Selector',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-range-selector/sf-range-selector.ts',
    features: ['Value range', 'Date and numeric axes', 'Period selector', 'Series', 'Change event'],
    usage: `<app-sf-range-selector [data]="rows" xName="x" yName="y" valueType="Double" seriesType="Area" />`,
    demo: rangeSelectorDemo,
  }),
  define({
    id: 'smith-chart',
    group: 'data-visualization',
    label: 'Smith Chart',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-smith-chart/sf-smith-chart.ts',
    features: ['Render type', 'Series', 'Markers', 'Data labels', 'Legend'],
    usage: `<app-sf-smith-chart [points]="points" renderType="Impedance" [markers]="true" />`,
    demo: smithChartDemo,
  }),
  define({
    id: 'barcode',
    group: 'data-visualization',
    label: 'Barcode Generator',
    status: 'wrapped',
    pkg: PKG.barcode,
    wrapper: 'src/app/shared/sf/sf-barcode/sf-barcode.ts',
    features: ['Code128 Code39 EAN UPC', 'QR Code', 'DataMatrix', 'Display text', 'Colors', 'Image export'],
    usage: `<app-sf-barcode kind="barcode" value="SYNC-128" type="Code128" [showText]="true" />`,
    demo: barcodeDemo,
  }),
  define({
    id: 'sparkline',
    group: 'data-visualization',
    label: 'Sparkline Charts',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-sparkline/sf-sparkline.ts',
    features: ['Line', 'Area', 'Column', 'Win loss', 'Markers', 'Range band', 'Tooltip', 'Series type'],
    toggles: [
      choose('seriesType', 'Series type', [
        { label: 'Line', value: 'Line' },
        { label: 'Area', value: 'Area' },
        { label: 'Column', value: 'Column' },
        { label: 'WinLoss', value: 'WinLoss' },
        { label: 'Pie', value: 'Pie' },
      ], 'Area'),
      flag('markers', 'Markers', { defaultOn: true }),
      flag('rangeBand', 'Range band', { defaultOn: true }),
      flag('tooltip', 'Tooltip', { defaultOn: true }),
    ],
    usage: `<app-sf-sparkline [data]="points" type="Area" height="44px" fill="#4c68e5" [markers]="true" [tooltip]="true" />\n// kpi-stat renders app-sf-sparkline for its trend`,
    demo: sparklineDemo,
  }),
  define({
    id: 'treemap',
    group: 'data-visualization',
    label: 'TreeMap',
    status: 'wrapped',
    pkg: PKG.treemap,
    wrapper: 'src/app/shared/sf/sf-treemap/sf-treemap.ts',
    features: ['Levels', 'Squarified and slice', 'Color mapping', 'Drill down', 'Labels', 'Legend', 'Selection'],
    usage: `<app-sf-treemap [data]="nodes" weightValuePath="value" labelPath="name" layout="Squarified" />`,
    demo: treemapDemo,
  }),
  define({
    id: 'bullet-chart',
    group: 'data-visualization',
    label: 'Bullet Chart',
    status: 'wrapped',
    pkg: PKG.charts,
    wrapper: 'src/app/shared/sf/sf-bullet-chart/sf-bullet-chart.ts',
    features: ['Value and target', 'Qualitative ranges', 'Orientation', 'Labels', 'Tooltip', 'Legend'],
    usage: `<app-sf-bullet-chart [data]="rows" valueField="value" targetField="target" [ranges]="ranges" />`,
    demo: bulletChartDemo,
  }),
  define({
    id: 'kanban',
    group: 'data-visualization',
    label: 'Kanban',
    status: 'wrapped',
    pkg: PKG.kanban,
    wrapper: 'src/app/shared/sf/sf-kanban/sf-kanban.ts',
    features: [
      'Drag and drop',
      'Columns',
      'Cards',
      'Swimlanes',
      'WIP limits',
      'Card templates',
      'Dialog editing',
      'Column toggle',
      'Drag events',
    ],
    toggles: [flag('allowDragAndDrop', 'Drag and drop', { defaultOn: true })],
    usage: `<app-sf-kanban [columns]="columns" [cards]="cards" [allowDragAndDrop]="true" />`,
    demo: kanbanDemo,
  }),
  define({
    id: 'sankey',
    group: 'data-visualization',
    label: 'Sankey',
    status: 'missing',
    pkg: PKG.charts,
    pkgVerified: false,
    pkgNote: 'ไม่มี Sankey ใน @syncfusion/ej2-angular-charts 32.2.9',
    features: ['Nodes and links', 'Node width and padding', 'Link color', 'Labels', 'Tooltip', 'Legend'],
    usage: planned('app-sf-sankey', PKG.charts, 'ไม่มี export ใน charts 32.2.9'),
    demo: sankeyDemo,
  }),

  define({
    id: 'button',
    group: 'buttons',
    label: 'Button',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-button/sf-button.ts',
    features: ['Variant', 'Size', 'Icon position', 'Toggle', 'Loading', 'Disabled'],
    toggles: [
      choose('variant', 'Variant', BUTTON_VARIANT_CHOICES, 'primary', 'variant'),
      choose('size', 'Size', BUTTON_SIZE_CHOICES, 'normal', 'size'),
      choose('iconPosition', 'Icon position', BUTTON_ICON_CHOICES, 'Left', 'iconPosition'),
      flag('isToggle', 'Toggle', { option: 'isToggle' }),
      flag('loading', 'Loading', { option: 'loading' }),
      flag('disabled', 'Disabled', { option: 'disabled' }),
    ],
    usage: `<app-sf-button\n  content="บันทึกแบบร่าง"\n  iconCss="e-icons e-check"\n  [options]="{ variant: 'primary', size: 'normal', iconPosition: 'Left' }"\n  (clicked)="save()"\n/>`,
    demo: buttonDemo,
  }),
  define({
    id: 'button-group',
    group: 'buttons',
    label: 'Button Group',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-button-group/sf-button-group.ts',
    features: ['Single and multiple selection', 'Orientation', 'Icon only', 'Value'],
    toggles: [
      choose('mode', 'Single and multiple selection', [
        { label: 'Single', value: 'single' },
        { label: 'Multiple', value: 'multiple' },
      ], 'single', 'mode'),
      choose('orientation', 'Orientation', [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Vertical', value: 'vertical' },
      ], 'horizontal', 'orientation'),
      flag('iconOnly', 'Icon only', { option: 'iconOnly' }),
    ],
    usage: `<app-sf-button-group\n  [items]="items"\n  [value]="value()"\n  [options]="{ mode: 'single', orientation: 'horizontal' }"\n  (valueChange)="value.set($event)"\n/>`,
    demo: buttonGroupDemo,
  }),
  define({
    id: 'dropdown-menu',
    group: 'buttons',
    label: 'Dropdown Menu',
    status: 'wrapped',
    pkg: PKG.splitbuttons,
    wrapper: 'src/app/shared/sf/sf-dropdown-menu/sf-dropdown-menu.ts',
    features: ['Items', 'Icons', 'Separators', 'Popup template', 'Select'],
    toggles: [flag('popupTemplate', 'Popup template')],
    usage: `<app-sf-dropdown-menu\n  content="การทำงาน"\n  iconCss="e-icons e-menu"\n  variant="primary"\n  [items]="items"\n  (select)="onSelect($event)"\n/>`,
    demo: dropdownMenuDemo,
  }),
  define({
    id: 'progress-button',
    group: 'buttons',
    label: 'Progress Button',
    status: 'wrapped',
    pkg: PKG.splitbuttons,
    wrapper: 'src/app/shared/sf/sf-progress-button/sf-progress-button.ts',
    features: ['Spinner position', 'Duration', 'enableProgress', 'Animation', 'Begin progress end'],
    toggles: [
      choose('spinPosition', 'Spinner position', SPIN_POSITION_CHOICES, 'Left', 'spinPosition'),
      choose('duration', 'Duration', [
        { label: '1 วินาที', value: '1000' },
        { label: '2 วินาที', value: '2000' },
        { label: '4 วินาที', value: '4000' },
      ], '2000', 'duration'),
      flag('enableProgress', 'enableProgress', { option: 'enableProgress', defaultOn: true }),
      choose('animationEffect', 'Animation', PROGRESS_ANIMATION_CHOICES, 'SlideLeft', 'animationEffect'),
    ],
    usage: `<app-sf-progress-button\n  content="ส่งออก"\n  iconCss="e-icons e-export"\n  [options]="{ variant: 'primary', enableProgress: true, duration: 2000, spinPosition: 'Left', animationEffect: 'SlideLeft' }"\n  (begin)="onBegin($event)"\n  (progress)="onProgress($event)"\n  (end)="onEnd($event)"\n/>`,
    demo: progressButtonDemo,
  }),
  define({
    id: 'split-button',
    group: 'buttons',
    label: 'Split Button',
    status: 'wrapped',
    pkg: PKG.splitbuttons,
    wrapper: 'src/app/shared/sf/sf-split-button/sf-split-button.ts',
    features: ['Primary action', 'Items', 'Icons', 'Click and select'],
    usage: `<app-sf-split-button\n  content="บันทึก"\n  iconCss="e-icons e-check"\n  variant="primary"\n  [items]="items"\n  (click)="onPrimary($event)"\n  (select)="onSelect($event)"\n/>`,
    demo: splitButtonDemo,
  }),
  define({
    id: 'chips',
    group: 'buttons',
    label: 'Chips',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-chips/sf-chips.ts',
    features: ['Single and multiple selection', 'Deletable', 'Avatar and icon', 'Value'],
    toggles: [
      choose('selection', 'Single and multiple selection', [
        { label: 'Single', value: 'Single' },
        { label: 'Multiple', value: 'Multiple' },
        { label: 'None', value: 'None' },
      ], 'Single', 'selection'),
      flag('enableDelete', 'Deletable', { option: 'enableDelete', defaultOn: true }),
    ],
    usage: `<app-sf-chips\n  [chips]="chips"\n  [value]="value()"\n  [options]="{ selection: 'Single', enableDelete: true }"\n  (valueChange)="value.set($event)"\n/>`,
    demo: chipsDemo,
  }),
  define({
    id: 'fab',
    group: 'buttons',
    label: 'FAB',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-fab/sf-fab.ts',
    features: ['Position', 'Target', 'Icon and text', 'Visibility'],
    toggles: [
      choose('position', 'Position', FAB_POSITION_CHOICES, 'BottomRight', 'position'),
      flag('visible', 'Visibility', { option: 'visible', defaultOn: true }),
    ],
    usage: `<app-sf-fab content="เพิ่ม" iconCss="e-icons e-plus" target="#page" [options]="{ position: 'BottomRight', visible: true }" />`,
    demo: fabDemo,
  }),
  define({
    id: 'speed-dial',
    group: 'buttons',
    label: 'Speed Dial',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-speed-dial/sf-speed-dial.ts',
    features: ['Items', 'Linear and radial', 'Direction', 'Open on hover', 'Modal', 'Templates'],
    toggles: [
      choose('mode', 'Linear and radial', [
        { label: 'Linear', value: 'Linear' },
        { label: 'Radial', value: 'Radial' },
      ], 'Linear', 'mode'),
      choose('direction', 'Direction', SPEED_DIAL_DIRECTION_CHOICES, 'Auto', 'direction'),
      flag('opensOnHover', 'Open on hover', { option: 'opensOnHover' }),
      flag('modal', 'Modal', { option: 'modal' }),
      flag('itemTemplate', 'Templates'),
    ],
    usage: `<app-sf-speed-dial\n  [items]="items"\n  openIconCss="e-icons e-plus"\n  [options]="{ mode: 'Linear', direction: 'Auto', opensOnHover: false, modal: false }"\n  (itemClick)="onItem($event)"\n/>`,
    demo: speedDialDemo,
  }),

  define({
    id: 'scheduler',
    group: 'calendars',
    label: 'Scheduler',
    status: 'wrapped',
    pkg: PKG.schedule,
    wrapper: 'src/app/shared/sf/sf-schedule/sf-schedule.ts',
    features: [
      'View',
      'Readonly',
      'Events',
      'Timeline views',
      'Resources',
      'Recurrence',
      'Drag and resize editing',
      'Quick info templates',
      'Work hours',
      'ICS and Excel export',
    ],
    toggles: [
      choose('currentView', 'View', VIEW_CHOICES, 'Week'),
      flag('readonly', 'Readonly', { defaultOn: true }),
    ],
    usage: `<app-sf-schedule [events]="events" [selectedDate]="date" currentView="Week" [readonly]="true" />`,
    demo: scheduleDemo,
  }),
  define({
    id: 'calendar',
    group: 'calendars',
    label: 'Calendar',
    status: 'wrapped',
    pkg: PKG.calendars,
    wrapper: 'src/app/shared/sf/sf-calendar/sf-calendar.ts',
    features: ['Value', 'First day Monday', 'Min and max', 'Multi selection', 'Start and depth', 'Week numbers', 'Islamic calendar', 'Day cell disable'],
    usage: `<app-sf-calendar [value]="date()" (valueChange)="date.set($event)" />`,
    demo: calendarDemo,
  }),
  define({
    id: 'datepicker',
    group: 'calendars',
    label: 'DatePicker',
    status: 'wrapped',
    pkg: PKG.calendars,
    wrapper: 'src/app/shared/sf/sf-datepicker/sf-datepicker.ts',
    features: ['Value', 'Placeholder', 'Format', 'Min and max', 'Strict mode', 'Clear and today', 'Float label', 'Masked input'],
    usage: `<app-sf-datepicker [value]="date()" placeholder="เลือกวันที่" (valueChange)="date.set($event)" />`,
    demo: datepickerDemo,
  }),
  define({
    id: 'daterangepicker',
    group: 'calendars',
    label: 'DateRangePicker',
    status: 'wrapped',
    pkg: PKG.calendars,
    wrapper: 'src/app/shared/sf/sf-date-range-picker/sf-date-range-picker.ts',
    features: ['Start and end', 'Presets', 'Min and max days', 'Format', 'Float label'],
    usage: `<app-sf-date-range-picker\n  [start]="start()"\n  [end]="end()"\n  format="dd/MM/yyyy"\n  (startChange)="start.set($event)"\n  (endChange)="end.set($event)"\n/>`,
    demo: dateRangePickerDemo,
  }),
  define({
    id: 'datetimepicker',
    group: 'calendars',
    label: 'DateTime Picker',
    status: 'wrapped',
    pkg: PKG.calendars,
    wrapper: 'src/app/shared/sf/sf-date-time-picker/sf-date-time-picker.ts',
    features: ['Value', 'Step', 'Min and max', 'Format', 'Strict mode', 'Masked input'],
    usage: `<app-sf-date-time-picker [value]="when()" format="dd/MM/yyyy HH:mm" [step]="30" (valueChange)="when.set($event)" />`,
    demo: dateTimePickerDemo,
  }),
  define({
    id: 'timepicker',
    group: 'calendars',
    label: 'TimePicker',
    status: 'wrapped',
    pkg: PKG.calendars,
    wrapper: 'src/app/shared/sf/sf-time-picker/sf-time-picker.ts',
    features: ['Value', 'Step', 'Min and max', '24 hour format', 'Scroll to'],
    usage: `<app-sf-time-picker [value]="time()" format="HH:mm" [step]="30" (valueChange)="time.set($event)" />`,
    demo: timePickerDemo,
  }),
  define({
    id: 'gantt',
    group: 'calendars',
    label: 'Gantt Chart',
    status: 'wrapped',
    pkg: PKG.gantt,
    wrapper: 'src/app/shared/sf/sf-gantt/sf-gantt.ts',
    features: [
      'Tasks',
      'Selection',
      'Day markers',
      'Project range',
      'Predecessor field',
      'Editing',
      'Resources',
      'Baselines',
      'Critical path',
      'Timeline zoom',
      'Toolbar',
      'Excel and PDF export',
    ],
    usage: `<app-sf-gantt [tasks]="tasks" [projectStart]="start" [projectEnd]="end" />`,
    demo: ganttDemo,
  }),

  define({
    id: 'textbox',
    group: 'inputs',
    label: 'TextBox',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-textbox/sf-textbox.ts',
    features: ['Value', 'Placeholder', 'Float label', 'Clear button', 'Icons', 'Input type', 'Disabled and readonly', 'Max length', 'Focus and blur'],
    toggles: [
      choose('floatLabelType', 'Float label', FLOAT_LABEL_CHOICES, 'Never', 'floatLabelType'),
      flag('showClearButton', 'Clear button', { option: 'showClearButton' }),
      flag('icons', 'Icons', { defaultOn: true }),
      choose('type', 'Input type', [
        { label: 'Text', value: 'text' },
        { label: 'Password', value: 'password' },
        { label: 'Email', value: 'email' },
      ], 'text', 'type'),
      flag('readonly', 'Disabled and readonly', { option: 'readonly' }),
      flag('disabled', 'Disabled and readonly', { option: 'enabled', onValue: false, offValue: true }),
    ],
    usage: `<app-sf-textbox\n  [value]="name()"\n  placeholder="พิมพ์ชื่อ"\n  [options]="{ floatLabelType: 'Never', showClearButton: false, type: 'text' }"\n  (valueChange)="name.set($event)"\n/>`,
    demo: textboxDemo,
  }),
  define({
    id: 'textarea',
    group: 'inputs',
    label: 'TextArea',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-textarea/sf-textarea.ts',
    features: ['Rows and cols', 'Resize mode', 'Max length counter', 'Float label', 'Value'],
    toggles: [
      choose('resizeMode', 'Resize mode', [
        { label: 'Vertical', value: 'Vertical' },
        { label: 'Horizontal', value: 'Horizontal' },
        { label: 'Both', value: 'Both' },
        { label: 'None', value: 'None' },
      ], 'Vertical', 'resizeMode'),
      choose('floatLabelType', 'Float label', FLOAT_LABEL_CHOICES, 'Never', 'floatLabelType'),
    ],
    usage: `<app-sf-textarea\n  [value]="note()"\n  [rows]="4"\n  [maxLength]="160"\n  placeholder="บันทึกย่อ"\n  [options]="{ resizeMode: 'Vertical', floatLabelType: 'Never' }"\n  (valueChange)="note.set($event)"\n/>`,
    demo: textAreaDemo,
  }),
  define({
    id: 'input-mask',
    group: 'inputs',
    label: 'Input Mask',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-input-mask/sf-input-mask.ts',
    features: ['Mask', 'Prompt character', 'Custom characters', 'Float label', 'Raw and formatted value', 'Thai phone and ID presets'],
    toggles: [
      choose('preset', 'Thai phone and ID presets', [
        { label: 'กำหนดเอง', value: 'custom' },
        { label: 'โทรศัพท์', value: 'thaiPhone' },
        { label: 'บัตรประชาชน', value: 'thaiId' },
      ], 'thaiPhone', 'preset'),
      choose('floatLabelType', 'Float label', FLOAT_LABEL_CHOICES, 'Never', 'floatLabelType'),
    ],
    usage: `<app-sf-input-mask\n  preset="thaiPhone"\n  [value]="phone()"\n  placeholder="กรอกตามรูปแบบ"\n  (valueChange)="phone.set($event)"\n  (maskedChange)="masked.set($event)"\n/>`,
    demo: inputMaskDemo,
  }),
  define({
    id: 'numeric',
    group: 'inputs',
    label: 'Numeric TextBox',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-number/sf-number.ts',
    features: ['Preset', 'Spin buttons', 'Min max step', 'Format', 'Decimals', 'THB currency', 'Strict mode'],
    toggles: [
      choose('preset', 'Preset', PRESET_CHOICES, 'default', 'preset'),
      flag('showSpinButton', 'Spin buttons', { option: 'showSpinButton', defaultOn: true }),
      flag('strictMode', 'Strict mode', { option: 'strictMode', defaultOn: true }),
    ],
    usage: `<app-sf-number\n  [value]="amount()"\n  [options]="{ preset: 'thb', showSpinButton: true, strictMode: true }"\n  (valueChange)="amount.set($event)"\n/>`,
    demo: numberDemo,
  }),
  define({
    id: 'radio-button',
    group: 'inputs',
    label: 'Radio Button',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-radio/sf-radio.ts',
    features: ['Items', 'Name', 'Orientation', 'Label position', 'Value'],
    toggles: [
      choose('orientation', 'Orientation', [
        { label: 'Vertical', value: 'vertical' },
        { label: 'Horizontal', value: 'horizontal' },
      ], 'vertical', 'orientation'),
      choose('labelPosition', 'Label position', LABEL_POSITION_CHOICES, 'After', 'labelPosition'),
    ],
    usage: `<app-sf-radio-group\n  [items]="items"\n  [value]="status()"\n  name="status"\n  [options]="{ orientation: 'vertical', labelPosition: 'After' }"\n  (valueChange)="status.set($event)"\n/>`,
    demo: radioDemo,
  }),
  define({
    id: 'checkbox',
    group: 'inputs',
    label: 'Checkbox',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-checkbox/sf-checkbox.ts',
    features: ['Checked', 'Disabled', 'Label', 'Indeterminate', 'Label position', 'Checkbox group'],
    toggles: [
      flag('indeterminate', 'Indeterminate', { option: 'indeterminate' }),
      choose('labelPosition', 'Label position', LABEL_POSITION_CHOICES, 'After', 'labelPosition'),
      choose('orientation', 'Checkbox group', [
        { label: 'Vertical', value: 'vertical' },
        { label: 'Horizontal', value: 'horizontal' },
      ], 'vertical'),
    ],
    usage: `<app-sf-checkbox\n  label="รับทราบ"\n  [checked]="on()"\n  [options]="{ labelPosition: 'After' }"\n  (checkedChange)="on.set($event)"\n/>\n<app-sf-checkbox-group [items]="items" [value]="selected()" orientation="vertical" name="notify" />`,
    demo: checkboxDemo,
  }),
  define({
    id: 'color-picker',
    group: 'inputs',
    label: 'Color Picker',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-color-picker/sf-color-picker.ts',
    features: ['Picker and palette', 'Inline', 'Preset colors', 'Opacity', 'No color', 'Value'],
    toggles: [
      choose('mode', 'Picker and palette', [
        { label: 'Picker', value: 'Picker' },
        { label: 'Palette', value: 'Palette' },
      ], 'Picker', 'mode'),
      flag('inline', 'Inline', { option: 'inline' }),
      flag('enableOpacity', 'Opacity', { option: 'enableOpacity', defaultOn: true }),
      flag('noColor', 'No color', { option: 'noColor' }),
    ],
    usage: `<app-sf-color-picker\n  [value]="color()"\n  [presetColors]="presets"\n  [options]="{ mode: 'Picker', inline: false, enableOpacity: true, noColor: false }"\n  (valueChange)="color.set($event)"\n/>`,
    demo: colorPickerDemo,
  }),
  define({
    id: 'file-upload',
    group: 'inputs',
    label: 'File Upload',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-file-upload/sf-file-upload.ts',
    features: ['Allowed extensions', 'Max file size', 'Multiple', 'Drop area', 'Chunk upload', 'Auto upload', 'Mock save and remove'],
    toggles: [
      flag('multiple', 'Multiple', { option: 'multiple', defaultOn: true }),
      flag('autoUpload', 'Auto upload', { option: 'autoUpload', defaultOn: true }),
      flag('chunkUpload', 'Chunk upload', { option: 'chunkUpload' }),
    ],
    usage: `<app-sf-file-upload\n  allowedExtensions=".png,.jpg,.pdf"\n  [maxFileSize]="2097152"\n  [multiple]="true"\n  [autoUpload]="true"\n  [mock]="true"\n  dropArea="#sf-upload-drop"\n/>\n// save/remove ต้องเป็น URL จำลอง ไม่ยิงแบ็กเอนด์จริง`,
    demo: fileUploadDemo,
  }),
  define({
    id: 'slider',
    group: 'inputs',
    label: 'Slider',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-slider/sf-slider.ts',
    features: ['Default min-range range', 'Ticks', 'Tooltip', 'Step', 'Limits', 'Orientation', 'Value'],
    toggles: [
      choose('type', 'Default min-range range', [
        { label: 'Default', value: 'Default' },
        { label: 'Min range', value: 'MinRange' },
        { label: 'Range', value: 'Range' },
      ], 'Default', 'type'),
      choose('orientation', 'Orientation', [
        { label: 'Horizontal', value: 'Horizontal' },
        { label: 'Vertical', value: 'Vertical' },
      ], 'Horizontal', 'orientation'),
    ],
    usage: `<app-sf-slider\n  [value]="level()"\n  [min]="0"\n  [max]="100"\n  [step]="5"\n  [ticks]="true"\n  [tooltip]="true"\n  [options]="{ type: 'Default', orientation: 'Horizontal' }"\n  (valueChange)="level.set($event)"\n/>`,
    demo: sliderDemo,
  }),
  define({
    id: 'toggle-switch',
    group: 'inputs',
    label: 'Toggle Switch Button',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-switch/sf-switch.ts',
    features: ['Checked', 'On and off labels', 'Disabled', 'Size'],
    toggles: [
      choose('size', 'Size', [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ], 'medium', 'size'),
      flag('disabled', 'Disabled', { option: 'disabled' }),
    ],
    usage: `<app-sf-switch\n  [checked]="on()"\n  onLabel="เปิด"\n  offLabel="ปิด"\n  [options]="{ size: 'medium', disabled: false }"\n  (checkedChange)="on.set($event)"\n/>`,
    demo: switchDemo,
  }),
  define({
    id: 'signature',
    group: 'inputs',
    label: 'Signature',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-signature/sf-signature.ts',
    features: ['Stroke width and color', 'Background', 'Undo redo clear', 'Export PNG JPEG SVG'],
    toggles: [
      choose('strokeColor', 'Stroke width and color', [
        { label: 'หมึก', value: '#202124' },
        { label: 'น้ำเงิน', value: '#1b6ef3' },
        { label: 'แดง', value: '#d93025' },
      ], '#202124', 'strokeColor'),
      choose('backgroundColor', 'Background', [
        { label: 'ขาว', value: '#ffffff' },
        { label: 'ครีม', value: '#fff8e7' },
        { label: 'เทา', value: '#f1f3f4' },
      ], '#ffffff', 'backgroundColor'),
      flag('saveWithBackground', 'Export PNG JPEG SVG', { option: 'saveWithBackground', defaultOn: true }),
    ],
    usage: `<app-sf-signature\n  [options]="{ strokeColor: '#202124', backgroundColor: '#ffffff', saveWithBackground: true }"\n  (exported)="image.set($event)"\n/>`,
    demo: signatureDemo,
  }),
  define({
    id: 'rating',
    group: 'inputs',
    label: 'Rating',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-rating/sf-rating.ts',
    features: ['Items count', 'Precision', 'Readonly', 'Reset', 'Label template', 'Tooltip'],
    toggles: [
      choose('precision', 'Precision', [
        { label: 'Full', value: 'Full' },
        { label: 'Half', value: 'Half' },
        { label: 'Quarter', value: 'Quarter' },
        { label: 'Exact', value: 'Exact' },
      ], 'Half', 'precision'),
      flag('readOnly', 'Readonly', { option: 'readOnly' }),
      flag('allowReset', 'Reset', { option: 'allowReset', defaultOn: true }),
      flag('showLabel', 'Label template', { option: 'showLabel', defaultOn: true }),
      flag('showTooltip', 'Tooltip', { option: 'showTooltip', defaultOn: true }),
    ],
    usage: `<app-sf-rating\n  [value]="score()"\n  [itemsCount]="5"\n  [options]="{ precision: 'Half', allowReset: true, showTooltip: true, showLabel: true }"\n  (valueChange)="score.set($event)"\n/>`,
    demo: ratingDemo,
  }),
  define({
    id: 'otp-input',
    group: 'inputs',
    label: 'OTP Input',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-otp-input/sf-otp-input.ts',
    features: ['Length', 'Type', 'Separator', 'Styling mode', 'Completed'],
    toggles: [
      choose('type', 'Type', [
        { label: 'Number', value: 'number' },
        { label: 'Text', value: 'text' },
        { label: 'Password', value: 'password' },
      ], 'number', 'type'),
      choose('separator', 'Separator', [
        { label: 'ไม่มี', value: '' },
        { label: 'ขีด', value: '-' },
        { label: 'ช่องว่าง', value: ' ' },
      ], '-', 'separator'),
      choose('stylingMode', 'Styling mode', [
        { label: 'Outlined', value: 'outlined' },
        { label: 'Underlined', value: 'underlined' },
        { label: 'Filled', value: 'filled' },
      ], 'outlined', 'stylingMode'),
    ],
    usage: `<app-sf-otp-input\n  [length]="6"\n  [options]="{ type: 'number', separator: '-', stylingMode: 'outlined' }"\n  (valueChange)="code.set($event)"\n  (completed)="done.set($event)"\n/>`,
    demo: otpInputDemo,
  }),
  define({
    id: 'speech-to-text',
    group: 'inputs',
    label: 'Speech To Text',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-speech-to-text/sf-speech-to-text.ts',
    features: ['Language th-TH', 'Interim results', 'Listening state', 'Transcript', 'Unsupported browser fallback'],
    toggles: [
      choose('lang', 'Language th-TH', [
        { label: 'ไทย', value: 'th-TH' },
        { label: 'English', value: 'en-US' },
      ], 'th-TH', 'lang'),
      flag('allowInterimResults', 'Interim results', { option: 'allowInterimResults', defaultOn: true }),
    ],
    usage: `<app-sf-speech-to-text\n  lang="th-TH"\n  [interim]="true"\n  (listeningChange)="listening.set($event)"\n  (transcriptChange)="onTranscript($event)"\n>\n  เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ\n</app-sf-speech-to-text>`,
    demo: speechToTextDemo,
  }),

  define({
    id: 'form-validation',
    group: 'forms',
    label: 'Form Validation',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-form-validator/sf-form-validator.ts',
    features: ['Rules map', 'Custom validators', 'Error placement', 'Reactive forms adapter'],
    usage: `<app-sf-form-validator [rules]="rules" [formGroup]="form" [placeInFormField]="true">\n  <!-- ช่องที่มี name ตรงกับ rules -->\n</app-sf-form-validator>`,
    demo: formValidatorDemo,
  }),
  define({
    id: 'query-builder',
    group: 'forms',
    label: 'Query Builder',
    status: 'wrapped',
    pkg: PKG.querybuilder,
    wrapper: 'src/app/shared/sf/sf-query-builder/sf-query-builder.ts',
    features: ['Columns', 'Rule groups', 'Operators', 'SQL export', 'Mongo export', 'Templates'],
    usage: `<app-sf-query-builder [columns]="columns" [rule]="rule()" (ruleChange)="rule.set($event)" />`,
    demo: queryBuilderDemo,
  }),
  define({
    id: 'form-builder',
    group: 'forms',
    label: 'Form Builder',
    status: 'missing',
    preview: true,
    pkg: PKG.formbuilder,
    pkgVerified: false,
    pkgNote: 'ไม่มีรุ่น 32.2.x (แพ็กเกจเริ่มที่ 35.1.37) จึงยังไม่ติดตั้ง placeholder อยู่ที่ src/app/shared/sf/sf-form-builder/sf-form-builder.ts หลัง SF_PREVIEW_ENABLED',
    features: ['Field palette', 'Drag-drop layout', 'Schema JSON'],
    usage: `// placeholder: src/app/shared/sf/sf-form-builder/sf-form-builder.ts\n// แพ็กเกจเริ่มที่ 35.1.37 — ไม่มีในสาย 32.2.x\n// <app-sf-form-builder /> แสดงช่องว่าง Preview เมื่อ SF_PREVIEW_ENABLED`,
    demo: formBuilderDemo,
  }),
  define({
    id: 'form-renderer',
    group: 'forms',
    label: 'Form Renderer',
    status: 'missing',
    preview: true,
    pkg: PKG.formrenderer,
    pkgVerified: false,
    pkgNote: 'ไม่มีรุ่น 32.2.x (แพ็กเกจเริ่มที่ 34.2.2) จึงยังไม่ติดตั้ง placeholder อยู่ที่ src/app/shared/sf/sf-form-renderer/sf-form-renderer.ts หลัง SF_PREVIEW_ENABLED',
    features: ['Schema JSON', 'Validation', 'Submit'],
    usage: `// placeholder: src/app/shared/sf/sf-form-renderer/sf-form-renderer.ts\n// แพ็กเกจเริ่มที่ 34.2.2 — ไม่มีในสาย 32.2.x\n// <app-sf-form-renderer [schema]="schema" /> แสดงช่องว่าง Preview เมื่อ SF_PREVIEW_ENABLED`,
    demo: formRendererDemo,
  }),

  define({
    id: 'autocomplete',
    group: 'dropdowns',
    label: 'AutoComplete',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-autocomplete/sf-autocomplete.ts',
    features: ['Data and fields', 'Remote DataManager', 'Filter type', 'Highlight', 'Min length', 'Grouping', 'Templates'],
    usage: `<app-sf-autocomplete [data]="items" [value]="text()" placeholder="ค้นหา" (valueChange)="text.set($event)" />`,
    demo: autoCompleteDemo,
  }),
  define({
    id: 'combobox',
    group: 'dropdowns',
    label: 'ComboBox',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-combobox/sf-combobox.ts',
    features: ['Allow custom', 'Filtering', 'Grouping', 'Templates', 'Autofill', 'Value'],
    usage: `<app-sf-combobox [data]="items" [value]="id()" placeholder="เลือกหรือพิมพ์" [allowCustom]="true" (valueChange)="id.set($event)" />`,
    demo: comboBoxDemo,
  }),
  define({
    id: 'dropdown-list',
    group: 'dropdowns',
    label: 'Dropdown List',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-dropdown/sf-dropdown.ts',
    features: ['Data id and text', 'Value', 'Placeholder', 'Fields mapping', 'Filtering', 'Grouping', 'Templates', 'Virtualization', 'Clear button', 'Disabled items'],
    usage: `<app-sf-dropdown [data]="items" [value]="id()" placeholder="เลือก" (valueChange)="id.set($event)" />`,
    demo: dropdownDemo,
  }),
  define({
    id: 'dropdown-tree',
    group: 'dropdowns',
    label: 'Dropdown Tree',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-dropdown-tree/sf-dropdown-tree.ts',
    features: ['Hierarchical fields', 'Checkbox', 'Filtering', 'Tree settings'],
    usage: `<app-sf-dropdown-tree [data]="nodes" [value]="picked()" [fields]="{ text: 'text', value: 'id', child: 'children' }" (valueChange)="picked.set($event)" />`,
    demo: dropdownTreeDemo,
  }),
  define({
    id: 'multiselect',
    group: 'dropdowns',
    label: 'MultiSelect Dropdown',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-multiselect/sf-multiselect.ts',
    features: ['Mode', 'Filtering', 'Select all', 'Checkbox selection', 'Value', 'Grouping', 'Virtualization', 'Custom values'],
    toggles: [
      choose('mode', 'Mode', MODE_CHOICES, 'Box', 'mode'),
      flag('allowFiltering', 'Filtering', { option: 'allowFiltering', defaultOn: true }),
      flag('showSelectAll', 'Select all', { option: 'showSelectAll' }),
    ],
    usage: `<app-sf-multiselect\n  [items]="items"\n  [value]="picked()"\n  [options]="{ mode: 'Box', allowFiltering: true }"\n  (valueChange)="picked.set($event)"\n/>`,
    demo: multiselectDemo,
  }),
  define({
    id: 'mention',
    group: 'dropdowns',
    label: 'Mention',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-mention/sf-mention.ts',
    features: ['Target', 'Mention character', 'Data and fields', 'Suggestion template', 'Select'],
    usage: `<app-sf-mention [data]="people" mentionChar="@">\n  <textarea></textarea>\n</app-sf-mention>`,
    demo: mentionDemo,
  }),
  define({
    id: 'list-box',
    group: 'dropdowns',
    label: 'List Box',
    status: 'wrapped',
    pkg: PKG.dropdowns,
    wrapper: 'src/app/shared/sf/sf-list-box/sf-list-box.ts',
    features: ['Selection', 'Checkbox', 'Drag between lists', 'Dual-list toolbar', 'Value'],
    usage: `<app-sf-list-box [data]="items" [value]="picked()" [showCheckbox]="true" (valueChange)="picked.set($event)" />`,
    demo: listBoxDemo,
  }),
  define({
    id: 'multicolumn-combobox',
    group: 'dropdowns',
    label: 'MultiColumn ComboBox',
    status: 'wrapped',
    pkg: PKG.multicolumn,
    wrapper: 'src/app/shared/sf/sf-multicolumn-combobox/sf-multicolumn-combobox.ts',
    features: ['Columns', 'Grid settings', 'Filtering', 'Virtualization', 'Value'],
    usage: `<app-sf-multicolumn-combobox [data]="rows" [columns]="columns" [value]="id()" (valueChange)="id.set($event)" />`,
    demo: multiColumnComboBoxDemo,
  }),

  define({
    id: 'accordion',
    group: 'navigation',
    label: 'Accordion',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-accordion/sf-accordion.ts',
    features: ['Items', 'Header and content templates', 'Expand mode', 'Expanded indices', 'Animation'],
    usage: `<app-sf-accordion [items]="items" expandMode="Single" [expandedIndices]="open()" (expandedIndicesChange)="open.set($event)" />`,
    demo: accordionDemo,
  }),
  define({
    id: 'appbar',
    group: 'navigation',
    label: 'AppBar',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-app-bar/sf-app-bar.ts',
    features: ['Mode', 'Position', 'Sticky', 'Color mode', 'Content slots'],
    usage: `<app-sf-app-bar mode="Regular" position="Top" colorMode="Inherit" [isSticky]="false">\n  <span leading>ชื่อระบบ</span>\n  <span trailing>การทำงาน</span>\n</app-sf-app-bar>`,
    demo: appBarDemo,
  }),
  define({
    id: 'breadcrumb',
    group: 'navigation',
    label: 'Breadcrumb',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-breadcrumb/sf-breadcrumb.ts',
    features: ['Router-aware items', 'Overflow mode', 'Max items', 'Separator template', 'Click'],
    usage: `<app-sf-breadcrumb [items]="crumbs" overflowMode="Menu" [maxItems]="4" />`,
    demo: breadcrumbDemo,
  }),
  define({
    id: 'carousel',
    group: 'navigation',
    label: 'Carousel',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-carousel/sf-carousel.ts',
    features: ['Items and templates', 'Auto play', 'Interval', 'Loop', 'Indicators', 'Buttons', 'Swipe'],
    usage: `<app-sf-carousel [items]="slides" [autoPlay]="false" [loop]="true" [swipe]="true" />`,
    demo: carouselDemo,
  }),
  define({
    id: 'context-menu',
    group: 'navigation',
    label: 'Context Menu',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-context-menu/sf-context-menu.ts',
    features: ['Target selector', 'Nested items', 'Icons', 'Separators', 'Before open', 'Select'],
    usage: `<app-sf-context-menu target="#surface" [items]="items" />`,
    demo: contextMenuDemo,
  }),
  define({
    id: 'menu-bar',
    group: 'navigation',
    label: 'Menu Bar',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-menu-bar/sf-menu-bar.ts',
    features: ['Items', 'Orientation', 'Hamburger', 'Templates', 'Show item on click', 'Select'],
    usage: `<app-sf-menu-bar [items]="items" orientation="Horizontal" [hamburgerMode]="false" />`,
    demo: menuBarDemo,
  }),
  define({
    id: 'sidebar',
    group: 'navigation',
    label: 'Sidebar',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-sidebar/sf-sidebar.ts',
    features: ['Type', 'Position', 'Dock size', 'Media query', 'Backdrop', 'isOpen'],
    usage: `<app-sf-sidebar type="Over" position="Left" [isOpen]="open()" [showBackdrop]="true" (isOpenChange)="open.set($event)" />`,
    demo: sidebarDemo,
  }),
  define({
    id: 'tabs',
    group: 'navigation',
    label: 'Tabs',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-tabs/sf-tabs.ts',
    features: ['String headers', 'Selected index', 'Header icons', 'Content templates', 'Overflow mode', 'Closable tabs', 'Reorder', 'Vertical'],
    usage: `<app-sf-tabs [tabs]="['ร่าง', 'ตรวจ', 'เสร็จ']" [selected]="index()" (selectedChange)="index.set($event)" />`,
    demo: tabsDemo,
  }),
  define({
    id: 'toolbar',
    group: 'navigation',
    label: 'Toolbar',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-toolbar/sf-toolbar.ts',
    features: ['Button separator template', 'Overflow mode', 'Alignment', 'Click'],
    usage: `<app-sf-toolbar [items]="items" overflowMode="Scrollable" align="Left" />`,
    demo: toolbarDemo,
  }),
  define({
    id: 'ribbon',
    group: 'navigation',
    label: 'Ribbon',
    status: 'wrapped',
    pkg: PKG.ribbon,
    wrapper: 'src/app/shared/sf/sf-ribbon/sf-ribbon.ts',
    features: ['Tabs groups items', 'Simplified and classic', 'Backstage', 'Contextual tabs', 'Gallery'],
    usage: `<app-sf-ribbon [tabs]="tabs" layout="Classic" [selectedTab]="tab()" (selectedTabChange)="tab.set($event)" />`,
    demo: ribbonDemo,
  }),
  define({
    id: 'treeview',
    group: 'navigation',
    label: 'TreeView',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-tree-view/sf-tree-view.ts',
    features: ['Hierarchical fields', 'Checkbox', 'Drag and drop', 'Node editing', 'Load on demand', 'Full row select', 'Expanded and checked'],
    usage: `<app-sf-tree-view [nodes]="nodes" [showCheckBox]="true" [loadOnDemand]="true" />`,
    demo: treeViewDemo,
  }),
  define({
    id: 'file-manager',
    group: 'navigation',
    label: 'File Manager',
    status: 'wrapped',
    pkg: PKG.filemanager,
    wrapper: 'src/app/shared/sf/sf-file-manager/sf-file-manager.ts',
    features: ['Large icons and details', 'Navigation pane', 'Toolbar', 'Upload', 'Context menu', 'Mock file provider'],
    usage: `// ผู้ให้ไฟล์เป็นตัวจำลองในหน่วยความจำ\n<app-sf-file-manager [files]="files" view="Details" [navigationPane]="true" />`,
    demo: fileManagerDemo,
  }),
  define({
    id: 'stepper',
    group: 'navigation',
    label: 'Stepper',
    status: 'wrapped',
    pkg: PKG.navigations,
    wrapper: 'src/app/shared/sf/sf-stepper/sf-stepper.ts',
    features: ['Steps', 'Active step', 'Linear', 'Bottom labels', 'Orientation', 'Label position', 'Step type', 'Per-step validation', 'Readonly'],
    toggles: [flag('linear', 'Linear')],
    usage: `<app-sf-stepper [steps]="steps" [activeStep]="step()" [linear]="false" (activeStepChange)="step.set($event)" />`,
    demo: stepperDemo,
  }),

  define({
    id: 'message',
    group: 'notifications',
    label: 'Message',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-message/sf-message.ts',
    features: ['Content', 'Content template', 'Severity', 'Variant', 'Icon', 'Dismissible', 'Compact'],
    toggles: [
      choose('severity', 'Severity', SEVERITY_CHOICES, 'Info', 'severity'),
      choose('variant', 'Variant', VARIANT_CHOICES, 'Filled', 'variant'),
      flag('showIcon', 'Icon', { option: 'showIcon', defaultOn: true }),
      flag('dismissible', 'Dismissible', { option: 'dismissible' }),
      flag('compact', 'Compact', { option: 'compact' }),
    ],
    usage: `<app-sf-message content="บันทึกแบบร่างแล้ว" [options]="{ severity: 'Success', variant: 'Filled', showIcon: true }" />`,
    demo: messageDemo,
  }),
  define({
    id: 'badge',
    group: 'notifications',
    label: 'Badge',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-badge/sf-badge.ts',
    features: ['Tone', 'Pill', 'Dot', 'Notification overlay', 'Position'],
    usage: `<app-sf-badge text="3" tone="info" [pill]="true" [overlay]="false" />`,
    demo: badgeDemo,
  }),
  define({
    id: 'toast',
    group: 'notifications',
    label: 'Toast',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-toast/sf-toast.ts',
    features: ['Position', 'Timeout', 'Progress bar', 'Action buttons', 'Newest on top', 'Thai titles'],
    usage: `// inject(SfToastService) — โฮสต์ <app-sf-toast /> ถ้าต้องการกำหนดตำแหน่งเอง\ntoasts.show({ title: 'บันทึกแล้ว', content: 'แบบร่างถูกเก็บ', severity: 'success' });`,
    demo: toastDemo,
  }),
  define({
    id: 'progress-bar',
    group: 'notifications',
    label: 'Progress Bar',
    status: 'wrapped',
    pkg: PKG.progressbar,
    wrapper: 'src/app/shared/sf/sf-progress-bar/sf-progress-bar.ts',
    features: ['Linear', 'Circular', 'Semi circular', 'Indeterminate', 'Buffer', 'Segments', 'Labels', 'Tone'],
    usage: `<app-sf-progress-bar kind="Linear" [value]="40" [showLabel]="true" />`,
    demo: progressBarDemo,
  }),
  define({
    id: 'skeleton',
    group: 'notifications',
    label: 'Skeleton',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-skeleton/sf-skeleton.ts',
    features: ['Text', 'Circle', 'Square', 'Rectangle', 'Shimmer'],
    usage: `<app-sf-skeleton shape="Text" width="100%" shimmerEffect="Wave" />`,
    demo: skeletonDemo,
  }),
];

/** Items that stay missing on Syncfusion 32.2.x. Do not install a newer major to close them. */
const DOCUMENTED_GAPS = new Set(['sankey', 'form-builder', 'form-renderer']);

function assertCatalog(entries: readonly SfCatalogEntry[]): void {
  if (entries.length !== 100) {
    throw new Error(`Syncfusion catalog expected 100 items, found ${entries.length}`);
  }
  const ids = new Set<string>();
  const groupOrder = SF_CATALOG_GROUPS.map((group) => group.id);
  let wrapped = 0;
  let partial = 0;
  let missing = 0;
  let preview = 0;
  let lastGroupIndex = -1;
  let lastGroup: CatalogGroupId | null = null;

  for (const entry of entries) {
    if (ids.has(entry.id)) throw new Error(`Duplicate catalog id: ${entry.id}`);
    ids.add(entry.id);
    const groupIndex = groupOrder.indexOf(entry.group);
    if (groupIndex < 0) throw new Error(`Unknown group for ${entry.id}`);
    if (entry.group !== lastGroup) {
      if (groupIndex < lastGroupIndex) throw new Error(`Group ${entry.group} is out of menu order`);
      lastGroup = entry.group;
      lastGroupIndex = groupIndex;
    }
    if (!entry.features.length) throw new Error(`Missing features for ${entry.id}`);
    if (!entry.pkg.startsWith('@syncfusion/')) throw new Error(`Package for ${entry.id} is not a Syncfusion package`);
    if (!entry.usage.trim()) throw new Error(`Missing usage snippet for ${entry.id}`);
    if (!entry.demo) throw new Error(`Missing demo loader for ${entry.id}`);
    if (entry.status === 'wrapped') {
      wrapped += 1;
      if (!entry.wrapper?.startsWith('src/app/shared/sf/')) {
        throw new Error(`Wrapped item ${entry.id} needs a shared/sf wrapper path`);
      }
      if (entry.demo === placeholderDemo) {
        throw new Error(`Wrapped item ${entry.id} still uses the placeholder demo`);
      }
    } else if (entry.wrapper) {
      throw new Error(`${entry.id} claims a wrapper but is ${entry.status}`);
    }
    if (entry.status === 'partial') {
      partial += 1;
      if (!entry.adHoc) throw new Error(`Partial item ${entry.id} has no ad hoc path`);
    }
    if (entry.status === 'missing') {
      missing += 1;
      if (!DOCUMENTED_GAPS.has(entry.id)) {
        throw new Error(`${entry.id} is missing without a documented 32.2.x gap`);
      }
      if (!entry.pkgNote) throw new Error(`Documented gap ${entry.id} needs a package note`);
    }
    if (entry.preview) preview += 1;
    for (const toggle of entry.toggles) {
      if (!entry.features.includes(toggle.feature)) {
        throw new Error(`Toggle "${toggle.feature}" on ${entry.id} is not listed in features`);
      }
    }
  }

  for (const group of SF_CATALOG_GROUPS) {
    if (!entries.some((entry) => entry.group === group.id)) {
      throw new Error(`Group ${group.id} has no items`);
    }
  }
  for (const id of DOCUMENTED_GAPS) {
    if (!ids.has(id)) throw new Error(`Documented gap ${id} is not in the catalog`);
  }
  if (wrapped !== 97 || partial !== 0 || missing !== 3 || preview !== 3) {
    throw new Error(`Catalog status drift: wrapped ${wrapped}, partial ${partial}, missing ${missing}, preview ${preview}`);
  }
}

assertCatalog(SF_CATALOG);

const SF_CATALOG_BY_ID = new Map(SF_CATALOG.map((entry) => [entry.id, entry]));

export function catalogEntryById(id: string): SfCatalogEntry | undefined {
  return SF_CATALOG_BY_ID.get(id);
}

export function catalogGroupLabel(id: CatalogGroupId): string {
  return SF_CATALOG_GROUPS.find((group) => group.id === id)?.label ?? id;
}

export function catalogCounts(): CatalogCounts {
  return {
    total: SF_CATALOG.length,
    wrapped: SF_CATALOG.filter((entry) => entry.status === 'wrapped').length,
    partial: SF_CATALOG.filter((entry) => entry.status === 'partial').length,
    missing: SF_CATALOG.filter((entry) => entry.status === 'missing').length,
    preview: SF_CATALOG.filter((entry) => entry.preview).length,
    groups: SF_CATALOG_GROUPS.length,
  };
}

export function catalogGroupSummaries(): CatalogGroupSummary[] {
  return SF_CATALOG_GROUPS.map((group) => {
    const items = SF_CATALOG.filter((entry) => entry.group === group.id);
    return {
      id: group.id,
      label: group.label,
      total: items.length,
      wrapped: items.filter((entry) => entry.status === 'wrapped').length,
      partial: items.filter((entry) => entry.status === 'partial').length,
      missing: items.filter((entry) => entry.status === 'missing').length,
      preview: items.filter((entry) => entry.preview).length,
      firstId: items[0]?.id ?? '',
    };
  });
}
