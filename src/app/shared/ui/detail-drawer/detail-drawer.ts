import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfTooltipComponent } from '../../sf/sf-tooltip/sf-tooltip';

@Component({
  selector: 'app-detail-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, SfTooltipComponent],
  template: `
    <dialog
      #dlg
      class="detail-drawer ui-dialog-motion"
      closedby="any"
      [style.width]="width()"
      aria-labelledby="detail-drawer-title"
      (close)="onNativeClose()"
    >
      <header class="detail-drawer__head">
        <div class="detail-drawer__titles">
          <h2 id="detail-drawer-title">{{ resolvedTitle() }}</h2>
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
      <footer class="detail-drawer__foot"><ng-content select="[footer]" /></footer>
    </dialog>
  `,
  styles: `
    :host { display: contents; }
    .detail-drawer {
      --drawer-inset: var(--space-4);
      margin: var(--drawer-inset) var(--drawer-inset) var(--drawer-inset) auto;
      height: calc(100dvh - var(--drawer-inset) * 2);
      max-height: calc(100dvh - var(--drawer-inset) * 2);
      max-width: calc(100vw - var(--drawer-inset) * 2);
      padding: 0;
      overflow: hidden;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
      color: var(--ink);
      box-shadow: var(--shadow-floating);
      display: none;
      flex-direction: column;
      overscroll-behavior: contain;
      --dialog-x: calc(100% + var(--drawer-inset));
      --dialog-y: 0px;
      --dialog-s: 1;
      --dialog-scrim: 55%;
    }
    .detail-drawer[open] { display: flex; }
    .detail-drawer::backdrop { backdrop-filter: blur(2px); }
    .detail-drawer__head,
    .detail-drawer__foot {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4) var(--space-5) var(--space-3);
      border-color: var(--line);
    }
    .detail-drawer__head { border-bottom: 1px solid var(--line); }
    .detail-drawer__foot {
      align-items: center;
      justify-content: flex-end;
      padding: var(--space-3) var(--space-5) var(--space-4);
      border-top: 1px solid var(--line);
    }
    .detail-drawer__foot:empty { display: none; }
    .detail-drawer__titles { display: grid; gap: var(--space-0-5); min-width: 0; flex: 1; }
    .detail-drawer__titles h2 {
      margin: 0;
      font-size: var(--text-lg);
      font-weight: 700;
      line-height: var(--leading-tight);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-drawer__titles p {
      margin: 0;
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
      overscroll-behavior: contain;
      padding: var(--space-4) var(--space-5);
      display: flex;
      flex-direction: column;
      gap: var(--space-2-5);
    }
    @media (max-width: 640px) {
      .detail-drawer { --drawer-inset: var(--space-2); }
      .detail-drawer__head { padding: var(--space-3-5) var(--space-4) var(--space-3); }
      .detail-drawer__foot { padding: var(--space-3) var(--space-4); }
      .detail-drawer__body { padding: var(--space-3-5) var(--space-4); }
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
    return this.title() || t('detailTitle');
  };
  protected readonly closeLabel = () => {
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
