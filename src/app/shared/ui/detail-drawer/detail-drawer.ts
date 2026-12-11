import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfTooltipComponent } from '../../sf/sf-tooltip/sf-tooltip';

@Component({
  selector: 'app-detail-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, SfTooltipComponent],
  template: `
    @if (open()) {
      <div class="detail-drawer__backdrop" aria-hidden="true" (click)="close.emit()"></div>
      <aside
        class="detail-drawer"
        [style.width]="width()"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
      >
        <header class="detail-drawer__head">
          <div class="detail-drawer__titles">
            <h2>{{ title() }}</h2>
            @if (subtitle()) {
              <p>{{ subtitle() }}</p>
            }
          </div>
          <div class="detail-drawer__actions">
            <ng-content select="[headerActions]" />
            <app-sf-tooltip content="ปิด" position="BottomCenter">
              <app-sf-button
                variant="flat"
                cssClass="e-round e-small e-icon-btn"
                iconCss="e-icons e-close"
                aria-label="ปิด"
                title="ปิด"
                [stateMotion]="true"
                (clicked)="close.emit()"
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
      </aside>
    }
  `,
  styles: `
    :host { display: contents; }
    .detail-drawer__backdrop {
      position: fixed;
      inset: 56px 0 0 0;
      z-index: 40;
      background: rgba(2, 6, 23, 0.6);
      backdrop-filter: blur(2px);
    }
    .detail-drawer {
      position: fixed;
      top: 56px;
      right: 0;
      bottom: 0;
      z-index: 50;
      display: flex;
      flex-direction: column;
      max-width: 100%;
      background: var(--surface);
      color: var(--ink);
      border-left: 1px solid var(--border-glass);
      box-shadow: var(--shadow-floating);
    }
    .detail-drawer__head,
    .detail-drawer__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 24px;
      border-color: var(--line);
    }
    .detail-drawer__head { border-bottom: 1px solid var(--line); }
    .detail-drawer__foot { border-top: 1px solid var(--line); justify-content: flex-end; }
    .detail-drawer__titles { min-width: 0; flex: 1; }
    .detail-drawer__titles h2 {
      margin: 0;
      font-size: 16px;
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-drawer__titles p {
      margin: 4px 0 0;
      font-size: 12px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-drawer__actions { display: flex; align-items: center; gap: 8px; }
    .detail-drawer__body {
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: 20px 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  `,
})
export class DetailDrawerComponent {
  readonly open = input(false);
  readonly title = input('รายละเอียด');
  readonly subtitle = input('');
  readonly width = input('580px');
  readonly close = output<void>();

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open()) this.close.emit();
  }
}
