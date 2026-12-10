export type BadgeTone =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'primary'
  | 'secondary'
  | 'teal'
  | 'violet'
  | 'coral'
  | 'indigo';

const TONE_CLASS: Record<BadgeTone, string> = {
  info: 'e-badge-info',
  success: 'e-badge-success',
  warning: 'e-badge-warning',
  danger: 'e-badge-danger',
  primary: 'e-badge-primary',
  secondary: 'e-badge-secondary',
  teal: 'e-badge-teal',
  violet: 'e-badge-violet',
  coral: 'e-badge-coral',
  indigo: 'e-badge-indigo',
};

export function badgeToneClass(tone: BadgeTone = 'info', pill = true): string {
  const base = `e-badge ${TONE_CLASS[tone] ?? TONE_CLASS.info}`;
  return pill ? `${base} e-badge-pill` : base;
}

export function resolveBadgeTone(
  value: string | boolean | null | undefined,
  toneMap?: Record<string, BadgeTone> | null,
  fallback: BadgeTone = 'info',
): BadgeTone {
  if (typeof value === 'boolean') {
    return value ? 'success' : 'danger';
  }
  if (value == null || value === '') {
    return fallback;
  }
  const key = String(value);
  if (toneMap && toneMap[key]) {
    return toneMap[key];
  }
  return fallback;
}

export const statusToneMap: Record<string, BadgeTone> = {
  ร่าง: 'secondary',
  กำลังทำ: 'primary',
  รอตรวจ: 'warning',
  เสร็จ: 'success',
  ระงับ: 'danger',
};
