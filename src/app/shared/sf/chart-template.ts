import type { AxisModel, LegendSettingsModel, TooltipSettingsModel } from '@syncfusion/ej2-angular-charts';

export const CHART_FONT = 'Sarabun, Tahoma, sans-serif';

export const CHART_PALETTE_LIGHT = ['#2746b3', '#0d9488', '#d97706', '#7c3aed', '#059669', '#e11d48', '#0284c7', '#ea580c'];
export const CHART_PALETTE_DARK = ['#6382f6', '#2dd4bf', '#fbbf24', '#a78bfa', '#34d399', '#fb7185', '#38bdf8', '#fb923c'];

const COLUMN_CORNER = { topLeft: 8, topRight: 8, bottomLeft: 0, bottomRight: 0 };
const BAR_CORNER = { topLeft: 0, topRight: 8, bottomLeft: 0, bottomRight: 8 };

type ChartRole = 'primary' | 'teal' | 'amber' | 'violet' | 'good' | 'danger' | 'info' | 'coral' | 'muted';

const ROLE_HEX: Record<ChartRole, { light: string; dark: string }> = {
  primary: { light: CHART_PALETTE_LIGHT[0], dark: CHART_PALETTE_DARK[0] },
  teal: { light: CHART_PALETTE_LIGHT[1], dark: CHART_PALETTE_DARK[1] },
  amber: { light: CHART_PALETTE_LIGHT[2], dark: CHART_PALETTE_DARK[2] },
  violet: { light: CHART_PALETTE_LIGHT[3], dark: CHART_PALETTE_DARK[3] },
  good: { light: CHART_PALETTE_LIGHT[4], dark: CHART_PALETTE_DARK[4] },
  danger: { light: CHART_PALETTE_LIGHT[5], dark: CHART_PALETTE_DARK[5] },
  info: { light: CHART_PALETTE_LIGHT[6], dark: CHART_PALETTE_DARK[6] },
  coral: { light: CHART_PALETTE_LIGHT[7], dark: CHART_PALETTE_DARK[7] },
  muted: { light: '#64748b', dark: '#94a3b8' },
};

const HEX_ROLE: Record<string, ChartRole> = {
  '#2746b3': 'primary',
  '#3154cc': 'primary',
  '#3b60dc': 'primary',
  '#4c68e5': 'primary',
  '#6382f6': 'primary',
  '#0d9488': 'teal',
  '#14b8a6': 'teal',
  '#2dd4bf': 'teal',
  '#d97706': 'amber',
  '#f59e0b': 'amber',
  '#fbbf24': 'amber',
  '#7c3aed': 'violet',
  '#8b5cf6': 'violet',
  '#a78bfa': 'violet',
  '#059669': 'good',
  '#10b981': 'good',
  '#34d399': 'good',
  '#e11d48': 'danger',
  '#f43f5e': 'danger',
  '#fb7185': 'danger',
  '#0284c7': 'info',
  '#0ea5e9': 'info',
  '#38bdf8': 'info',
  '#ea580c': 'coral',
  '#f97316': 'coral',
  '#fb923c': 'coral',
  '#64748b': 'muted',
  '#94a3b8': 'muted',
};

function liveToken(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function roleColor(role: ChartRole, isDark: boolean): string {
  if (role === 'primary') {
    return liveToken('--primary', ROLE_HEX.primary[isDark ? 'dark' : 'light']);
  }
  if (role === 'teal') return liveToken('--teal', ROLE_HEX.teal[isDark ? 'dark' : 'light']);
  if (role === 'amber') return liveToken('--amber', ROLE_HEX.amber[isDark ? 'dark' : 'light']);
  if (role === 'violet') return liveToken('--violet', ROLE_HEX.violet[isDark ? 'dark' : 'light']);
  if (role === 'good') return liveToken('--good', ROLE_HEX.good[isDark ? 'dark' : 'light']);
  if (role === 'danger') return liveToken('--bad', ROLE_HEX.danger[isDark ? 'dark' : 'light']);
  if (role === 'info') return liveToken('--cyan', ROLE_HEX.info[isDark ? 'dark' : 'light']);
  if (role === 'coral') return liveToken('--coral', ROLE_HEX.coral[isDark ? 'dark' : 'light']);
  return ROLE_HEX[role][isDark ? 'dark' : 'light'];
}

export function chartPalette(isDark: boolean): string[] {
  return [
    roleColor('primary', isDark),
    roleColor('teal', isDark),
    roleColor('amber', isDark),
    roleColor('violet', isDark),
    roleColor('good', isDark),
    roleColor('danger', isDark),
    roleColor('info', isDark),
    roleColor('coral', isDark),
  ];
}

export function resolveChartHeight(height: string | undefined, fallback = '260px'): string {
  const trimmed = height?.trim();
  return trimmed || fallback;
}

export function chartCornerFor(type: string, index: number, series: readonly { type: string }[]): object {
  if (type === 'Column') return COLUMN_CORNER;
  if (type === 'Bar') return BAR_CORNER;
  if (type === 'StackingColumn' || type === 'StackingBar') {
    let last = -1;
    for (let i = 0; i < series.length; i++) {
      if (series[i]?.type === type) last = i;
    }
    if (index !== last) return {};
    return type === 'StackingColumn' ? COLUMN_CORNER : BAR_CORNER;
  }
  return {};
}

function normalizeHex(color: string): string | null {
  const raw = color.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(raw)) return raw;
  if (/^#[0-9a-f]{3}$/.test(raw)) {
    return `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`;
  }
  return null;
}

function rgbToHex(r: number, g: number, b: number): string {
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const n = hex.slice(1);
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Map a known brand hex onto the active theme palette. Unknown colors stay as given. */
export function resolveChartFill(color: string | undefined, isDark: boolean): string | undefined {
  if (!color) return color;
  const trimmed = color.trim();
  const hex = normalizeHex(trimmed);
  if (hex && HEX_ROLE[hex]) {
    return roleColor(HEX_ROLE[hex], isDark);
  }
  const rgba = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (rgba) {
    const key = rgbToHex(Number(rgba[1]), Number(rgba[2]), Number(rgba[3]));
    const role = HEX_ROLE[key];
    if (role) {
      const base = roleColor(role, isDark);
      if (rgba[4] != null && rgba[4] !== '1') return hexToRgba(base, Number(rgba[4]));
      return base;
    }
  }
  return color;
}

export function resolveMarker(marker: object | undefined, isDark: boolean): object {
  if (!marker || typeof marker !== 'object') return marker ?? {};
  const source = marker as Record<string, unknown>;
  const next: Record<string, unknown> = { ...source };
  if (typeof source['fill'] === 'string') {
    next['fill'] = resolveChartFill(source['fill'], isDark);
  }
  return next;
}

function chartGridColor(isDark: boolean): string {
  return isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(100, 116, 139, 0.28)';
}

function withFont(
  style: { fontFamily?: string; size?: string; color?: string; fontWeight?: string } | undefined,
  fallbackSize: string,
): { fontFamily: string; size: string; color?: string; fontWeight?: string } {
  return {
    size: style?.size || fallbackSize,
    color: style?.color,
    fontWeight: style?.fontWeight,
    fontFamily: CHART_FONT,
  };
}

export function decorateChartAxis(axis: AxisModel, isDark: boolean, role: 'x' | 'y'): AxisModel {
  const valueType = axis.valueType;
  const kind =
    valueType === 'Category' ? 'category' : valueType === 'Double' || valueType === 'DateTime' ? 'value' : role === 'x' ? 'category' : 'value';
  const grid = axis.majorGridLines ?? {};
  const majorGridLines =
    grid.width === 0
      ? { width: 0 }
      : kind === 'category'
        ? { width: 0 }
        : { width: 1, dashArray: '4,4', color: chartGridColor(isDark) };
  return {
    ...axis,
    labelStyle: withFont(axis.labelStyle, '12px'),
    titleStyle: axis.title || axis.titleStyle ? withFont(axis.titleStyle, '12px') : axis.titleStyle,
    majorTickLines: axis.majorTickLines ?? { width: 0 },
    lineStyle: axis.lineStyle ?? { width: 0 },
    majorGridLines,
  };
}

export function decorateChartLegend(
  extra: LegendSettingsModel | undefined,
  defaults: LegendSettingsModel,
): LegendSettingsModel {
  return {
    ...defaults,
    ...(extra ?? {}),
    textStyle: { size: '12px', ...(extra?.textStyle ?? {}), fontFamily: CHART_FONT },
  };
}

export function decorateChartTooltip(
  extra: TooltipSettingsModel | undefined,
  defaults: TooltipSettingsModel,
): TooltipSettingsModel {
  return {
    ...defaults,
    ...(extra ?? {}),
    textStyle: { size: '12px', ...(extra?.textStyle ?? {}), fontFamily: CHART_FONT },
  };
}
