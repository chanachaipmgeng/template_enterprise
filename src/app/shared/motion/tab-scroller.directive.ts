import { DestroyRef, Directive, ElementRef, NgZone, OnInit, inject } from '@angular/core';

/**
 * Horizontal tab strip: edge-fade classes plus keep the active tab in view.
 * Runs outside the Angular zone.
 */
@Directive({
  selector: '[appTabScroller]',
  host: { class: 'tab-scroller' },
})
export class TabScrollerDirective implements OnInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    const el = this.host.nativeElement;

    this.zone.runOutsideAngular(() => {
      let raf: number | null = null;
      let lastActive: Element | null = null;

      const updateEdges = () => {
        const max = el.scrollWidth - el.clientWidth;
        const scrollable = max > 2;
        el.classList.toggle('is-overflow-start', scrollable && el.scrollLeft > 2);
        el.classList.toggle('is-overflow-end', scrollable && el.scrollLeft < max - 2);
      };

      const revealActive = () => {
        const active = el.querySelector('.is-active, [aria-selected="true"]') as HTMLElement | null;
        if (!active || active === lastActive) return;
        lastActive = active;
        if (el.scrollWidth - el.clientWidth <= 2) return;
        const elRect = el.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();
        const offset = activeRect.left - elRect.left + el.scrollLeft;
        const target = offset - (el.clientWidth - activeRect.width) / 2;
        el.scrollTo({ left: Math.max(0, target), behavior: 'auto' });
      };

      const schedule = () => {
        if (raf !== null) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          revealActive();
          updateEdges();
        });
      };

      const onScroll = () => {
        if (raf !== null) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          updateEdges();
        });
      };

      el.addEventListener('scroll', onScroll, { passive: true });
      const observer = new MutationObserver((records) => {
        if (records.every((record) => record.target === el && record.type === 'attributes')) return;
        schedule();
      });
      observer.observe(el, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'aria-selected'],
      });
      const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
        lastActive = null;
        schedule();
      }) : null;
      resize?.observe(el);
      schedule();

      this.destroyRef.onDestroy(() => {
        el.removeEventListener('scroll', onScroll);
        observer.disconnect();
        resize?.disconnect();
        if (raf !== null) cancelAnimationFrame(raf);
      });
    });
  }
}
