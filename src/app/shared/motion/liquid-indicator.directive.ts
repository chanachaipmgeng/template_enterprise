import { AfterViewInit, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { prefersReducedMotion } from './count-up';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * A sliding highlight behind the active choice of a segmented row.
 *
 * Moves in two beats like a drop of water: the leading edge races to the new choice, then the trailing edge
 * follows. Styles live in `styles/app/_motion-wrap.scss` (`.liquid-indicator`) because the node is created outside Angular's view.
 */
@Directive({
  selector: '[appLiquidIndicator]',
  standalone: true,
})
export class LiquidIndicatorDirective implements AfterViewInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  /** CSS selector of the active child, e.g. `.choice.is-active`. */
  readonly appLiquidIndicator = input('.is-active');

  private thumb?: HTMLElement;
  private last: Box | null = null;
  private timer?: ReturnType<typeof setTimeout>;
  private frame = 0;

  ngAfterViewInit(): void {
    const host = this.host.nativeElement;
    const thumb = document.createElement('span');
    thumb.className = 'liquid-indicator';
    thumb.setAttribute('aria-hidden', 'true');
    host.classList.add('has-liquid-indicator');
    host.prepend(thumb);
    this.thumb = thumb;

    this.frame = requestAnimationFrame(() => {
      this.measure(false);
      // Only enable transitions after the first placement so the thumb does not fly in from the corner.
      requestAnimationFrame(() => thumb.classList.add('is-ready'));
    });

    const mutations = new MutationObserver(() => this.schedule(true));
    mutations.observe(host, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.schedule(false)) : null;
    resize?.observe(host);

    this.destroyRef.onDestroy(() => {
      mutations.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(this.frame);
      if (this.timer) clearTimeout(this.timer);
      thumb.remove();
    });
  }

  private schedule(animate: boolean): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.measure(animate));
  }

  private measure(animate: boolean): void {
    const thumb = this.thumb;
    const active = this.host.nativeElement.querySelector<HTMLElement>(this.appLiquidIndicator());
    if (!thumb || !active || active.offsetWidth === 0) return;
    const next: Box = { x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight };
    const prev = this.last;
    if (prev && same(prev, next)) return;
    this.last = next;
    if (this.timer) clearTimeout(this.timer);

    const sameRow = prev !== null && prev.y === next.y && prev.height === next.height;
    if (!animate || !prev || !sameRow || prefersReducedMotion()) {
      thumb.classList.remove('is-stretch');
      this.place(thumb, next);
      return;
    }
    const start = Math.min(prev.x, next.x);
    const end = Math.max(prev.x + prev.width, next.x + next.width);
    thumb.classList.add('is-stretch');
    this.place(thumb, { ...next, x: start, width: end - start });
    this.timer = setTimeout(() => {
      thumb.classList.remove('is-stretch');
      this.place(thumb, next);
    }, 140);
  }

  private place(thumb: HTMLElement, box: Box): void {
    thumb.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
    thumb.style.width = `${box.width}px`;
    thumb.style.height = `${box.height}px`;
  }
}

function same(a: Box, b: Box): boolean {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}
