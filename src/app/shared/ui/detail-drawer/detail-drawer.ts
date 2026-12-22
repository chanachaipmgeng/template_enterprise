import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfTooltipComponent } from '../../sf/sf-tooltip/sf-tooltip';

@Component({
  selector: 'app-detail-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, SfTooltipComponent],
  template: `
    <dialog
      #dlg
      class="detail-drawer"
      closedby="any"
      [style.width]="width()"
      aria-labelledby="detail-drawer-title"
      (close)="onNativeClose()"
    >
      <header class="detail-drawer__head">
        <div class="detail-drawer__titles">
          <h1 id="detail-drawer-title">{{ resolvedTitle() }}</h1>
          @if (subtitle()) {
            <p>{{ subtitle() }}</p>
          }
        </div>
        <div class="detail-drawer__actions">
          <ng-content select="[headerActions]" />
          <app-sf-tooltip [content]="closeLabel()" position="BottomCenter">
            <app-sf-button
              variant="flat"
              cssClass="e-round e-small e-icon-btn"
              iconCss="e-icons e-close"
              [ariaLabel]="closeLabel()"
              [title]="closeLabel()"
              [stateMotion]="true"
              (clicked)="requestClose()"
            />
          </app-sf-tooltip>
        </div>
      </header>
      <div class="detail-drawer__body">
        <ng-content />
      </div>
      <footer class="detail-drawer__foot">
        <ng-content select="[footer]" />
      </footer>
    </dialog>
  `,
  styles: `
    :host { display: contents; }
    .detail-drawer {
      margin: 0 0 0 auto;
      height: 100dvh;
      max-height: 100dvh;
      max-width: 100%;
      padding: 0;
      border: 0;
      border-left: 1px solid var(--border-glass);
      background: var(--surface-glass-strong);
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
      color: var(--ink);
      box-shadow: var(--shadow-floating);
      display: none;
      flex-direction: column;
      overscroll-behavior: contain;
      opacity: 0;
      transition-property: opacity, transform, display, overlay;
      transition-duration: calc(var(--ui-dur) * 1.33);
      transition-timing-function: var(--ui-ease);
      transition-behavior: allow-discrete;
    }
    .detail-drawer[open] {
      display: flex;
      opacity: 1;
      @starting-style {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .detail-drawer { transform: translateX(24px); }
      :host-context(html:not([data-motion='reduce'])) .detail-drawer[open] {
        transform: none;
        @starting-style { transform: translateX(24px); }
      }
    }
    :host-context(html[data-motion='full']) .detail-drawer { transform: translateX(24px); }
    :host-context(html[data-motion='full']) .detail-drawer[open] {
      transform: none;
      @starting-style { transform: translateX(24px); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .detail-drawer,
      :host-context(html:not([data-motion='full'])) .detail-drawer::backdrop {
        transition-duration: var(--ui-dur-press);
      }
    }
    .detail-drawer::backdrop {
      background: color-mix(in srgb, var(--scrim) 0%, transparent);
      backdrop-filter: blur(2px);
      overflow: hidden;
      overscroll-behavior: contain;
      transition-property: background-color, display, overlay;
      transition-duration: calc(var(--ui-dur) * 1.33);
      transition-timing-function: ease-out;
      transition-behavior: allow-discrete;
    }
    .detail-drawer[open]::backdrop {
      background: color-mix(in srgb, var(--scrim) 60%, transparent);
      @starting-style {
        background: color-mix(in srgb, var(--scrim) 0%, transparent);
      }
    }
    .detail-drawer__head,
    .detail-drawer__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4) var(--space-6);
      border-color: var(--line);
    }
    .detail-drawer__head { border-bottom: 1px solid var(--line); }
    .detail-drawer__foot { border-top: 1px solid var(--line); justify-content: flex-end; }
    .detail-drawer__titles { min-width: 0; flex: 1; }
    .detail-drawer__titles h1 {
      margin: 0;
      font-size: var(--text-lg);
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-drawer__titles p {
      margin: var(--space-1) 0 0;
      font-size: var(--text-sm);
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-drawer__actions { display: flex; align-items: center; gap: var(--space-2); }
    .detail-drawer__body {
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: var(--space-5) var(--space-6);
      display: flex;
      flex-direction: column;
      gap: var(--space-2-5);
    }
  `,
})
export class DetailDrawerComponent {
  readonly open = input(false);
  readonly title = input('');
  readonly subtitle = input('');
  readonly width = input('580px');
  readonly closed = output<void>();

  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dlg');
  protected readonly resolvedTitle = () => {
    localeSignal();
    return this.title() || t('detailTitle');
  };
  protected readonly closeLabel = () => {
    localeSignal();
    return t('close');
  };

  constructor() {
    effect(() => {
      const el = this.dialog()?.nativeElement;
      if (!el) return;
      if (this.open() && !el.open) {
        el.showModal();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
  }

  protected requestClose(): void {
    this.dialog()?.nativeElement.close();
  }

  protected onNativeClose(): void {
    if (this.open()) this.closed.emit();
  }
}
