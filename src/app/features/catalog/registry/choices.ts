import { type CatalogToggleChoice } from '../../../shared/sf/catalog-demo/catalog-model';

/** Option lists the catalog toggles share. */
export const SERIES_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Column', value: 'Column' },
  { label: 'Line', value: 'Line' },
  { label: 'Spline', value: 'Spline' },
  { label: 'Area', value: 'Area' },
  { label: 'Spline area', value: 'SplineArea' },
];

export const VIEW_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Day', value: 'Day' },
  { label: 'Week', value: 'Week' },
  { label: 'Month', value: 'Month' },
  { label: 'Agenda', value: 'Agenda' },
];

export const SEVERITY_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Normal', value: 'Normal' },
  { label: 'Info', value: 'Info' },
  { label: 'Success', value: 'Success' },
  { label: 'Warning', value: 'Warning' },
  { label: 'Error', value: 'Error' },
];

export const VARIANT_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Text', value: 'Text' },
  { label: 'Outlined', value: 'Outlined' },
  { label: 'Filled', value: 'Filled' },
];

export const BUTTON_VARIANT_CHOICES: readonly CatalogToggleChoice[] = [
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

export const BUTTON_SIZE_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Small', value: 'small' },
];

export const BUTTON_ICON_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
  { label: 'Top', value: 'Top' },
  { label: 'Bottom', value: 'Bottom' },
];

export const SPIN_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
  { label: 'Top', value: 'Top' },
  { label: 'Bottom', value: 'Bottom' },
  { label: 'Center', value: 'Center' },
];

export const PROGRESS_ANIMATION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'None', value: 'None' },
  { label: 'Slide left', value: 'SlideLeft' },
  { label: 'Slide right', value: 'SlideRight' },
  { label: 'Slide up', value: 'SlideUp' },
  { label: 'Slide down', value: 'SlideDown' },
  { label: 'Zoom in', value: 'ZoomIn' },
  { label: 'Zoom out', value: 'ZoomOut' },
];

export const FAB_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Bottom right', value: 'BottomRight' },
  { label: 'Bottom center', value: 'BottomCenter' },
  { label: 'Bottom left', value: 'BottomLeft' },
  { label: 'Top right', value: 'TopRight' },
  { label: 'Top left', value: 'TopLeft' },
];

export const SPEED_DIAL_DIRECTION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Auto', value: 'Auto' },
  { label: 'Up', value: 'Up' },
  { label: 'Down', value: 'Down' },
  { label: 'Left', value: 'Left' },
  { label: 'Right', value: 'Right' },
];

export const MODE_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Default', value: 'Default' },
  { label: 'Box', value: 'Box' },
  { label: 'Delimiter', value: 'Delimiter' },
  { label: 'CheckBox', value: 'CheckBox' },
];

export const PRESET_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Default', value: 'default' },
  { label: 'จำนวนเต็ม', value: 'int' },
  { label: 'เปอร์เซ็นต์', value: 'percent' },
  { label: 'ทศนิยม 0.25', value: 'md' },
  { label: 'ปี พ.ศ.', value: 'yearBe' },
  { label: 'บาท', value: 'thb' },
];

export const FLOAT_LABEL_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'Never', value: 'Never' },
  { label: 'Auto', value: 'Auto' },
  { label: 'Always', value: 'Always' },
];

export const LABEL_POSITION_CHOICES: readonly CatalogToggleChoice[] = [
  { label: 'After', value: 'After' },
  { label: 'Before', value: 'Before' },
];
