import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent],
  template: `
    <div class="error" role="alert">
      <strong>{{ title() }}</strong>
      @if (description()) {
        <p class="fine">{{ description() }}</p>
      }
      <app-sf-button content="ลองใหม่" variant="outline" [stateMotion]="true" (clicked)="retry.emit()" />
    </div>
  `,
  styles: `
    .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2, 8px);
      padding: 36px 20px;
      text-align: center;
      color: var(--muted);
    }
    .error strong { color: var(--ink); font-size: var(--text-lg, 16px); }
    .error p { margin: 0; }
  `,
})
export class ErrorStateComponent {
  readonly title = input('โหลดข้อมูลไม่สำเร็จ');
  readonly description = input('');
  readonly retry = output<void>();
}
