/** Accent names the blocks share. Each maps to a theme token, so a theme swap retints every block. */
export type Tone = 'primary' | 'teal' | 'violet' | 'amber' | 'coral' | 'cyan' | 'good' | 'bad';

export const TONES: readonly Tone[] = ['primary', 'teal', 'violet', 'amber', 'coral', 'cyan', 'good', 'bad'];

/** CSS colour for a tone, for tags, rules and chips that take a custom property such as `--tag-tone`. */
export function toneVar(tone: Tone): string {
  return tone === 'primary' ? 'var(--primary-bright)' : `var(--${tone})`;
}
