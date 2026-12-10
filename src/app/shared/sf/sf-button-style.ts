export type SfButtonVariant =
  | 'normal'
  | 'primary'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'
  | 'flat'
  | 'outline'
  | 'round';

export type SfButtonSize = 'small' | 'normal';

export type SfButtonIconPosition = 'Left' | 'Right' | 'Top' | 'Bottom';

export type SfSplitIconPosition = 'Left' | 'Top';

const VARIANT_CLASS: Record<SfButtonVariant, string> = {
  normal: '',
  primary: 'e-primary',
  success: 'e-success',
  info: 'e-info',
  warning: 'e-warning',
  danger: 'e-danger',
  flat: 'e-flat',
  outline: 'e-outline',
  round: 'e-round',
};

export function sfButtonCssClass(
  variant: SfButtonVariant | null | undefined,
  size: SfButtonSize | null | undefined,
  extra?: string | null,
): string {
  const parts: string[] = [];
  if (variant && variant !== 'normal') {
    const token = VARIANT_CLASS[variant];
    if (token) parts.push(token);
  }
  if (size === 'small') parts.push('e-small');
  if (extra) parts.push(extra);
  return parts.join(' ');
}

export function sfFiniteNumber(value: number | string | null | undefined, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}
