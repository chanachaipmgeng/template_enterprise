import { AfterViewInit, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { prefersReducedMotion } from './count-up';

@Directive({
  selector: '[appStagger]',
  standalone: true,
})
export class StaggerDirective implements AfterViewInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  readonly staggerStep = input<number>(60);
  readonly staggerMax = input<number>(350);

  ngAfterViewInit(): void {
    const host = this.el.nativeElement;
    if (typeof window === 'undefined' || prefersReducedMotion()) {
      return;
    }

    host.classList.add('motion-stagger-host');
    const apply = () => {
      const step = Math.max(20, this.staggerStep());
      const cap = Math.max(step, this.staggerMax());
      Array.from(host.children).forEach((child, idx) => {
        const node = child as HTMLElement;
        node.style.setProperty('--stagger-delay', `${Math.min(idx * step, cap)}ms`);
        node.classList.add('motion-stagger-item');
      });
    };
    apply();

    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => apply());
      mo.observe(host, { childList: true });
      this.destroyRef.onDestroy(() => mo.disconnect());
    }
  }
}
