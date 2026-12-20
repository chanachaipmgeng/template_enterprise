import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { prefersReducedMotion } from './count-up';

@Component({
  selector: 'app-animated-number',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="anim-num tabular-nums">{{ prefix() }}{{ formatted() }}{{ suffix() }}</span>`,
  styles: `
    .anim-num {
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class AnimatedNumberComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly value = input<number>(0);
  readonly decimals = input<number>(0);
  readonly duration = input<number>(480);
  readonly prefix = input<string>('');
  readonly suffix = input<string>('');
  protected readonly displayed = signal(0);
  private rafId = 0;
  private currentVal = 0;

  constructor() {
    effect(() => {
      const target = Number.isFinite(this.value()) ? this.value() : 0;
      this.animateTo(target, Math.max(80, this.duration()));
    });
    this.destroyRef.onDestroy(() => {
      if (this.rafId) cancelAnimationFrame(this.rafId);
    });
  }

  protected formatted(): string {
    const dec = Math.max(0, Math.min(4, this.decimals()));
    return this.displayed().toLocaleString('en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
  }

  private animateTo(target: number, duration: number): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const reduced =
      typeof window !== 'undefined' && prefersReducedMotion();
    if (reduced || typeof requestAnimationFrame === 'undefined') {
      this.currentVal = target;
      this.displayed.set(target);
      return;
    }
    const from = this.currentVal;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = from + (target - from) * eased;
      this.currentVal = next;
      this.displayed.set(next);
      if (t < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.currentVal = target;
        this.displayed.set(target);
        this.rafId = 0;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
