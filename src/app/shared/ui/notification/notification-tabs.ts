import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model } from '@angular/core';
import { nextTabIndex } from '../page-header/header-model';

export interface NotificationTab {
  id: string;
  label: string;
  /** Unread number shown next to the label. Hidden when 0 or missing. */
  count?: number;
}

/** Underlined tabs for a notification panel. Arrow keys, Home and End move between the tabs. */
@Component({
  selector: 'app-notification-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntab" role="tablist" [attr.aria-label]="label()">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          class="ntab-item ui-motion ui-press"
          [id]="idFor(tab.id)"
          [class.is-active]="tab.id === value()"
          [attr.aria-selected]="tab.id === value()"
          [attr.aria-controls]="panelId() || null"
          [attr.tabindex]="tab.id === value() ? 0 : -1"
          (click)="value.set(tab.id)"
          (keydown)="onKey($event)"
        >
          {{ tab.label }}
          @if (tab.count) {
            <span class="ntab-count">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ntab { display: flex; gap: var(--space-1); overflow-x: auto; border-bottom: 1px solid var(--border-glass); scrollbar-width: none; }
    .ntab-item {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-2) var(--space-3);
      border: 0;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .ntab-item:hover:not(.is-active) { color: var(--ink); }
    .ntab-item:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; border-radius: var(--radius-nested); }
    .ntab-item.is-active { border-bottom-color: var(--primary-bright); color: var(--ink); }
    .ntab-count {
      min-width: 18px;
      padding: 0 var(--space-1);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 22%, transparent);
      color: var(--ink);
      font-size: var(--text-xs);
      font-weight: 700;
      line-height: 18px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class NotificationTabsComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly tabs = input.required<readonly NotificationTab[]>();
  readonly value = model('');
  /** Accessible name of the tab list. */
  readonly label = input('');
  /** Id of the tab panel the tabs control. */
  readonly panelId = input('');

  protected idFor(tabId: string): string {
    return `ntab-${this.panelId() || 'x'}-${tabId}`;
  }

  protected onKey(event: KeyboardEvent): void {
    const tabs = this.tabs();
    const current = Math.max(0, tabs.findIndex((tab) => tab.id === this.value()));
    const next = nextTabIndex(current, event.key, tabs.map(() => ({ disabled: false })));
    if (next === current) return;
    event.preventDefault();
    const target = tabs[next];
    if (!target) return;
    this.value.set(target.id);
    queueMicrotask(() => this.host.nativeElement.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus());
  }
}
