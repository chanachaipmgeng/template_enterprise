import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent],
  template: `
    <div class="empty" role="status">
      <strong>{{ title() }}</strong>
      @if (description()) {
        <p class="fine">{{ description() }}</p>
      }
      @if (actionLabel()) {
        <app-sf-button [content]="actionLabel()" variant="primary" [stateMotion]="true" (clicked)="action.emit()" />
      }
      <ng-content />
    </div>
  `,
  styles: `
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2, 8px);
      padding: 36px 20px;
      text-align: center;
      color: var(--muted);
    }
    .empty strong { color: var(--ink); font-size: var(--text-lg, 16px); }
    .empty p { margin: 0; }
  `,
})
export class EmptyStateComponent {
  readonly title = input('ยังไม่มีรายการ');
  readonly description = input('');
  readonly actionLabel = input('');
  readonly action = output<void>();
}
