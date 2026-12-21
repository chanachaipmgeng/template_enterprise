import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface GridRowAction {
  id: string;
  label: string;
  /** Syncfusion icon classes, for example `e-icons e-eye`. */
  icon: string;
  tone?: 'default' | 'danger';
}

/** Icon buttons at the end of a row. Each has an accessible label and a tooltip. */
@Component({
  selector: 'app-grid-row-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ra" role="group">
      @for (action of actions(); track action.id) {
        <button
          type="button"
          class="ra-btn ui-motion ui-press"
          [class.is-danger]="action.tone === 'danger'"
          [attr.aria-label]="action.label + ' ' + subject()"
          [title]="action.label"
          (click)="run($event, action)"
        >
          <span [class]="action.icon" aria-hidden="true"></span>
        </button>
      }
    </span>
  `,
  styles: `
    :host { display: inline-block; }
    .ra { display: inline-flex; align-items: center; gap: var(--space-1); }
    .ra-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .ra-btn:hover { background: color-mix(in srgb, var(--primary) 14%, transparent); color: var(--primary-bright); }
    .ra-btn.is-danger:hover { background: color-mix(in srgb, var(--bad) 16%, transparent); color: var(--bad); }
    .ra-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
  `,
})
export class GridRowActionsComponent {
  readonly actions = input.required<readonly GridRowAction[]>();
  /** Names the row for screen readers, for example the invoice code. */
  readonly subject = input('');
  readonly action = output<string>();

  protected run(event: Event, action: GridRowAction): void {
    event.stopPropagation();
    this.action.emit(action.id);
  }
}
