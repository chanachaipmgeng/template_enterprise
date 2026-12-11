import { AfterViewInit, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** Class that turns on active / selected / focus motion for Syncfusion surfaces. */
export const SF_SURFACE_MOTION_CLASS = 'sf-surface-motion';

const POPUP_SELECTOR = '.e-popup, .e-menu-popup, .e-menu-wrapper';

/**
 * Keeps an existing css class string and appends the surface-motion class
 * when a wrapper opts in. Portaled menus copy this class onto their popup.
 */
export function sfSurfaceMotionClass(enabled: boolean | null | undefined, cssClass?: string | null): string {
  const tokens = (cssClass ?? '')
    .split(/\s+/)
    .filter((token) => token.length > 0 && token !== SF_SURFACE_MOTION_CLASS);
  if (enabled) tokens.push(SF_SURFACE_MOTION_CLASS);
  return tokens.join(' ');
}

/**
 * Puts the surface-motion class on a catalog stage so every demo inside it
 * picks up list, tab, menu, and button state motion. Popups that Syncfusion
 * moves to `document.body` are stamped while this stage is alive.
 * Tab panel glide uses a transform; after it finishes the panel settles to none.
 */
@Directive({
  selector: '[appSfSurfaceMotion]',
  host: { class: SF_SURFACE_MOTION_CLASS },
})
export class SfSurfaceMotionDirective implements AfterViewInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    const stage = this.el.nativeElement;
    const stamp = (node: Node) => stampPortaledPopup(node, stage);
    const observer = new MutationObserver((records) => {
      for (const record of records) releaseSettledTab(record);
    });
    observer.observe(stage, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
      attributeOldValue: true,
    });
    const bodyObserver = new MutationObserver((records) => {
      for (const record of records) record.addedNodes.forEach(stamp);
    });
    bodyObserver.observe(document.body, { childList: true });

    const settlePanel = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!(event instanceof AnimationEvent) || event.animationName !== 'tabPanelGlide') return;
      if (!target.classList.contains('e-item')) return;
      target.classList.add('sf-motion-settled');
    };
    stage.addEventListener('animationend', settlePanel);
    stage.addEventListener('animationcancel', settlePanel);

    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      bodyObserver.disconnect();
      stage.removeEventListener('animationend', settlePanel);
      stage.removeEventListener('animationcancel', settlePanel);
    });
  }
}

function releaseSettledTab(record: MutationRecord): void {
  const target = record.target;
  if (!(target instanceof HTMLElement) || !target.classList.contains('e-item')) return;
  const wasActive = (record.oldValue ?? '').split(/\s+/).includes('e-active');
  if (!wasActive && target.classList.contains('e-active')) {
    target.classList.remove('sf-motion-settled');
  }
}

function stampPortaledPopup(node: Node, stage: HTMLElement): void {
  if (!(node instanceof HTMLElement) || stage.contains(node)) return;
  const popups: HTMLElement[] = [];
  if (node.matches(POPUP_SELECTOR)) popups.push(node);
  node.querySelectorAll(POPUP_SELECTOR).forEach((popup) => popups.push(popup as HTMLElement));
  for (const popup of popups) {
    const menuShell = popup.matches('.e-menu-popup, .e-menu-wrapper');
    const hasSurface = Boolean(popup.querySelector('.e-menu-item, .e-list-item, .e-btn'));
    if (menuShell || hasSurface) popup.classList.add(SF_SURFACE_MOTION_CLASS);
  }
}
