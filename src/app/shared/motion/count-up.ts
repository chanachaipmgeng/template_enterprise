import { Directive, ElementRef, OnChanges, OnDestroy, OnInit, inject, input } from '@angular/core';

export function prefersReducedMotion(): boolean {
  if (typeof document !== 'undefined') {
    const pref = document.documentElement.dataset['motion'];
    if (pref === 'reduce') return true;
    if (pref === 'full') return false;
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnChanges, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private raf = 0;
  private timer = 0;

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
    if (this.timer) window.clearTimeout(this.timer);
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  private restart(): void {
    this.stop();
    const el = this.host.nativeElement;
    const raw = this.appCountUp();
    const finalText = String(raw ?? '');
    const numeric = typeof raw === 'number' ? raw : Number(String(raw).replace(/,/g, ''));
    if (!Number.isFinite(numeric) || prefersReducedMotion()) {
      el.textContent = finalText;
      return;
    }
    const duration = Math.max(200, this.countUpDuration());
    const startAt = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = numeric * eased;
      el.textContent = Number.isInteger(numeric) ? String(Math.round(current)) : current.toFixed(1);
      if (t < 1) {
        this.raf = requestAnimationFrame(tick);
      } else {
        el.textContent = finalText;
      }
    };
    el.textContent = '0';
    this.raf = requestAnimationFrame(tick);
  }
}
