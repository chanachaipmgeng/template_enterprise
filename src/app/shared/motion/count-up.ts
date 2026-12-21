import { Directive, ElementRef, OnChanges, OnDestroy, OnInit, inject, input } from '@angular/core';

export function prefersReducedMotion(): boolean {
  if (typeof document !== 'undefined') {
    const pref = document.documentElement.dataset['motion'];
    if (pref === 'reduce') return true;
    if (pref === 'full') return false;
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface CountParts {
  prefix: string;
  suffix: string;
  value: number;
  decimals: number;
  grouped: boolean;
}

/**
 * Splits a display value such as "1,472", "92%", "4.8" or "฿1,279.00" into a number and the text around it.
 * Returns null when the text is not a single number, so values like "2026-12" or "1/5" are left as they are.
 */
export function parseCountValue(raw: string | number | null | undefined): CountParts | null {
  const text = String(raw ?? '').trim();
  const match = /^([^\d-]*)(-?\d[\d,]*(?:\.\d+)?)(\D*)$/.exec(text);
  if (!match) return null;
  const digits = match[2]!;
  const value = Number(digits.replace(/,/g, ''));
  if (!Number.isFinite(value)) return null;
  const dot = digits.indexOf('.');
  return {
    prefix: match[1]!,
    suffix: match[3]!,
    value,
    decimals: dot < 0 ? 0 : digits.length - dot - 1,
    grouped: digits.includes(','),
  };
}

/** Writes `value` in the same shape as the parsed text: same prefix, suffix, decimals and grouping. */
export function formatCountValue(parts: CountParts, value: number): string {
  const body = value.toLocaleString('en-US', {
    minimumFractionDigits: parts.decimals,
    maximumFractionDigits: parts.decimals,
    useGrouping: parts.grouped,
  });
  return `${parts.prefix}${body}${parts.suffix}`;
}

@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnChanges, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private raf = 0;
  /** Last number shown, so a changed value counts from the old figure instead of from zero. */
  private shown: number | null = null;

  readonly appCountUp = input<string | number>('');
  readonly countUpDuration = input<number>(1100);

  ngOnInit(): void {
    this.restart();
  }

  ngOnChanges(): void {
    this.restart();
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private restart(): void {
    this.stop();
    const el = this.host.nativeElement;
    const raw = this.appCountUp();
    const finalText = String(raw ?? '');
    const parts = parseCountValue(raw);
    if (!parts || prefersReducedMotion()) {
      el.textContent = finalText;
      this.shown = parts?.value ?? null;
      return;
    }
    const from = this.shown ?? 0;
    if (from === parts.value) {
      el.textContent = finalText;
      return;
    }
    const duration = Math.max(200, this.countUpDuration());
    const startAt = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (parts.value - from) * eased;
      this.shown = current;
      if (t < 1) {
        el.textContent = formatCountValue(parts, current);
        this.raf = requestAnimationFrame(tick);
      } else {
        this.shown = parts.value;
        el.textContent = finalText;
        this.raf = 0;
      }
    };
    el.textContent = formatCountValue(parts, from);
    this.raf = requestAnimationFrame(tick);
  }
}
