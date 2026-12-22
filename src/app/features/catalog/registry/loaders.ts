import { type CatalogDemoLoader } from '../../../shared/sf/catalog-demo/catalog-model';

/** One lazy loader per catalog demo. A group file imports only the loaders its items use. */
export const placeholderDemo: CatalogDemoLoader = () =>
  import('../demos/catalog-placeholder.demo').then((m) => m.CatalogPlaceholderDemo);

export const gridDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-grid/sf-grid.demo').then((m) => m.SfGridCatalogDemo);
export const pivotTableDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-pivot-table/sf-pivot-table.demo').then((m) => m.SfPivotTableCatalogDemo);
export const treeGridDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-tree-grid/sf-tree-grid.demo').then((m) => m.SfTreeGridCatalogDemo);
export const chartDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-chart/sf-chart.demo').then((m) => m.SfChartCatalogDemo);
export const chart3dDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-chart-3d/sf-chart-3d.demo').then((m) => m.SfChart3DCatalogDemo);
export const circularChart3dDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-circular-chart-3d/sf-circular-chart-3d.demo').then((m) => m.SfCircularChart3DCatalogDemo);
export const stockChartDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-stock-chart/sf-stock-chart.demo').then((m) => m.SfStockChartCatalogDemo);
export const arcGaugeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-arc-gauge/sf-arc-gauge.demo').then((m) => m.SfArcGaugeCatalogDemo);
export const circularGaugeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-circular-gauge/sf-circular-gauge.demo').then((m) => m.SfCircularGaugeCatalogDemo);
export const diagramDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-diagram/sf-diagram.demo').then((m) => m.SfDiagramCatalogDemo);
export const heatmapDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-heatmap/sf-heatmap.demo').then((m) => m.SfHeatMapCatalogDemo);
export const linearGaugeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-linear-gauge/sf-linear-gauge.demo').then((m) => m.SfLinearGaugeCatalogDemo);
export const mapsDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-maps/sf-maps.demo').then((m) => m.SfMapsCatalogDemo);
export const rangeSelectorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-range-selector/sf-range-selector.demo').then((m) => m.SfRangeSelectorCatalogDemo);
export const smithChartDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-smith-chart/sf-smith-chart.demo').then((m) => m.SfSmithChartCatalogDemo);
export const barcodeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-barcode/sf-barcode.demo').then((m) => m.SfBarcodeCatalogDemo);
export const sparklineDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-sparkline/sf-sparkline.demo').then((m) => m.SfSparklineCatalogDemo);
export const treemapDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-treemap/sf-treemap.demo').then((m) => m.SfTreeMapCatalogDemo);
export const bulletChartDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-bullet-chart/sf-bullet-chart.demo').then((m) => m.SfBulletChartCatalogDemo);
export const kanbanDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-kanban/sf-kanban.demo').then((m) => m.SfKanbanCatalogDemo);
export const sankeyDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-sankey/sf-sankey.demo').then((m) => m.SfSankeyCatalogDemo);
export const scheduleDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-schedule/sf-schedule.demo').then((m) => m.SfScheduleDemo);
export const calendarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-calendar/sf-calendar.demo').then((m) => m.SfCalendarDemo);
export const datepickerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-datepicker/sf-datepicker.demo').then((m) => m.SfDatepickerDemo);
export const dateRangePickerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-date-range-picker/sf-date-range-picker.demo').then((m) => m.SfDateRangePickerDemo);
export const dateTimePickerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-date-time-picker/sf-date-time-picker.demo').then((m) => m.SfDateTimePickerDemo);
export const timePickerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-time-picker/sf-time-picker.demo').then((m) => m.SfTimePickerDemo);
export const ganttDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-gantt/sf-gantt.demo').then((m) => m.SfGanttDemo);
export const textboxDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-textbox/sf-textbox.demo').then((m) => m.SfTextboxDemo);
export const textAreaDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-textarea/sf-textarea.demo').then((m) => m.SfTextAreaDemo);
export const inputMaskDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-input-mask/sf-input-mask.demo').then((m) => m.SfInputMaskDemo);
export const numberDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-number/sf-number.demo').then((m) => m.SfNumberDemo);
export const radioDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-radio/sf-radio.demo').then((m) => m.SfRadioDemo);
export const checkboxDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-checkbox/sf-checkbox.demo').then((m) => m.SfCheckboxDemo);
export const colorPickerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-color-picker/sf-color-picker.demo').then((m) => m.SfColorPickerDemo);
export const fileUploadDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-file-upload/sf-file-upload.demo').then((m) => m.SfFileUploadDemo);
export const sliderDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-slider/sf-slider.demo').then((m) => m.SfSliderDemo);
export const switchDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-switch/sf-switch.demo').then((m) => m.SfSwitchDemo);
export const signatureDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-signature/sf-signature.demo').then((m) => m.SfSignatureDemo);
export const ratingDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-rating/sf-rating.demo').then((m) => m.SfRatingDemo);
export const otpInputDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-otp-input/sf-otp-input.demo').then((m) => m.SfOtpInputDemo);
export const speechToTextDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-speech-to-text/sf-speech-to-text.demo').then((m) => m.SfSpeechToTextDemo);
export const autoCompleteDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-autocomplete/sf-autocomplete.demo').then((m) => m.SfAutoCompleteCatalogDemo);
export const comboBoxDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-combobox/sf-combobox.demo').then((m) => m.SfComboBoxCatalogDemo);
export const dropdownDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dropdown/sf-dropdown.demo').then((m) => m.SfDropdownCatalogDemo);
export const dropdownTreeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dropdown-tree/sf-dropdown-tree.demo').then((m) => m.SfDropdownTreeCatalogDemo);
export const multiselectDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-multiselect/sf-multiselect.demo').then((m) => m.SfMultiSelectCatalogDemo);
export const mentionDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-mention/sf-mention.demo').then((m) => m.SfMentionCatalogDemo);
export const listBoxDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-list-box/sf-list-box.demo').then((m) => m.SfListBoxCatalogDemo);
export const multiColumnComboBoxDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-multicolumn-combobox/sf-multicolumn-combobox.demo').then((m) => m.SfMultiColumnComboBoxCatalogDemo);
export const avatarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-avatar/sf-avatar.demo').then((m) => m.AvatarCatalogDemo);
export const cardDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-card/sf-card.demo').then((m) => m.CardCatalogDemo);
export const dialogDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dialog/sf-dialog.demo').then((m) => m.DialogCatalogDemo);
export const predefinedDialogsDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dialog/sf-predefined-dialogs.demo').then((m) => m.PredefinedDialogsCatalogDemo);
export const listViewDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-listview/sf-listview.demo').then((m) => m.ListViewCatalogDemo);
export const tooltipDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-tooltip/sf-tooltip.demo').then((m) => m.TooltipCatalogDemo);
export const splitterDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-splitter/sf-splitter.demo').then((m) => m.SplitterCatalogDemo);
export const dashboardLayoutDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dashboard-layout/sf-dashboard-layout.demo').then((m) => m.DashboardLayoutCatalogDemo);
export const timelineDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-timeline/sf-timeline.demo').then((m) => m.TimelineCatalogDemo);
export const tabsDemo: CatalogDemoLoader = () => import('../demos/tabs.demo').then((m) => m.TabsCatalogDemo);
export const stepperDemo: CatalogDemoLoader = () => import('../demos/stepper.demo').then((m) => m.StepperCatalogDemo);
export const messageDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-message/sf-message.demo').then((m) => m.MessageCatalogDemo);
export const badgeDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-badge/sf-badge.demo').then((m) => m.BadgeCatalogDemo);
export const toastDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-toast/sf-toast.demo').then((m) => m.ToastCatalogDemo);
export const progressBarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-progress-bar/sf-progress-bar.demo').then((m) => m.ProgressBarCatalogDemo);
export const skeletonDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-skeleton/sf-skeleton.demo').then((m) => m.SkeletonCatalogDemo);
export const formValidatorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-form-validator/sf-form-validator.demo').then((m) => m.SfFormValidatorDemo);
export const queryBuilderDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-query-builder/sf-query-builder.demo').then((m) => m.SfQueryBuilderDemo);
export const formBuilderDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-form-builder/sf-form-builder.demo').then((m) => m.SfFormBuilderDemo);
export const formRendererDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-form-renderer/sf-form-renderer.demo').then((m) => m.SfFormRendererDemo);
export const accordionDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-accordion/sf-accordion.demo').then((m) => m.SfAccordionCatalogDemo);
export const appBarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-app-bar/sf-app-bar.demo').then((m) => m.SfAppBarCatalogDemo);
export const breadcrumbDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-breadcrumb/sf-breadcrumb.demo').then((m) => m.SfBreadcrumbCatalogDemo);
export const carouselDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-carousel/sf-carousel.demo').then((m) => m.SfCarouselCatalogDemo);
export const contextMenuDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-context-menu/sf-context-menu.demo').then((m) => m.SfContextMenuCatalogDemo);
export const menuBarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-menu-bar/sf-menu-bar.demo').then((m) => m.SfMenuBarCatalogDemo);
export const sidebarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-sidebar/sf-sidebar.demo').then((m) => m.SfSidebarCatalogDemo);
export const toolbarDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-toolbar/sf-toolbar.demo').then((m) => m.SfToolbarCatalogDemo);
export const ribbonDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-ribbon/sf-ribbon.demo').then((m) => m.SfRibbonCatalogDemo);
export const treeViewDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-tree-view/sf-tree-view.demo').then((m) => m.SfTreeViewCatalogDemo);
export const fileManagerDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-file-manager/sf-file-manager.demo').then((m) => m.SfFileManagerCatalogDemo);
export const buttonDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-button/sf-button.demo').then((m) => m.ButtonCatalogDemo);
export const buttonGroupDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-button-group/sf-button-group.demo').then((m) => m.ButtonGroupCatalogDemo);
export const dropdownMenuDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-dropdown-menu/sf-dropdown-menu.demo').then((m) => m.DropdownMenuCatalogDemo);
export const progressButtonDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-progress-button/sf-progress-button.demo').then((m) => m.ProgressButtonCatalogDemo);
export const splitButtonDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-split-button/sf-split-button.demo').then((m) => m.SplitButtonCatalogDemo);
export const chipsDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-chips/sf-chips.demo').then((m) => m.ChipsCatalogDemo);
export const fabDemo: CatalogDemoLoader = () => import('../../../shared/sf/sf-fab/sf-fab.demo').then((m) => m.FabCatalogDemo);
export const speedDialDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-speed-dial/sf-speed-dial.demo').then((m) => m.SpeedDialCatalogDemo);
export const smartPasteDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-smart-paste/sf-smart-paste.demo').then((m) => m.SfSmartPasteDemo);
export const smartTextAreaDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-smart-textarea/sf-smart-textarea.demo').then((m) => m.SfSmartTextAreaDemo);
export const aiAssistViewDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-ai-assistview/sf-ai-assistview.demo').then((m) => m.SfAiAssistViewDemo);
export const chatUiDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-chat-ui/sf-chat-ui.demo').then((m) => m.SfChatUiDemo);
export const inlineAiAssistDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-inline-ai-assist/sf-inline-ai-assist.demo').then((m) => m.SfInlineAiAssistDemo);
export const inPlaceEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-in-place-editor/sf-in-place-editor.demo').then((m) => m.InPlaceEditorCatalogDemo);
export const richTextEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-rich-text-editor/sf-rich-text-editor.demo').then((m) => m.RichTextEditorCatalogDemo);
export const modernRichTextEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-modern-rich-text-editor/sf-modern-rich-text-editor.demo').then((m) => m.ModernRichTextEditorCatalogDemo);
export const markdownEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-markdown-editor/sf-markdown-editor.demo').then((m) => m.MarkdownEditorCatalogDemo);
export const imageEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-image-editor/sf-image-editor.demo').then((m) => m.ImageEditorCatalogDemo);
export const blockEditorDemo: CatalogDemoLoader = () =>
  import('../../../shared/sf/sf-block-editor/sf-block-editor.demo').then((m) => m.BlockEditorCatalogDemo);
