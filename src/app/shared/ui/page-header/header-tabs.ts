import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { HeaderTab, isTabNavKey, nextTabIndex } from './header-model';

/**
 * Tab strip for page headers: no content panel, only the selection.
 * Arrow keys, Home and End move between tabs and skip disabled ones.
 */
@Component({
  selector: 'app-header-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ht"
      role="tablist"
      [class.ht--pill]="variant() === 'pill'"
      [attr.aria-label]="label() || defaultLabel()"
    >
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          class="ht-tab ui-motion ui-press"
          [class.is-active]="tab.id === value()"
          [attr.data-id]="tab.id"
          [attr.aria-selected]="tab.id === value()"
          [attr.tabindex]="tab.id === focusId() ? 0 : -1"
          [disabled]="tab.disabled"
          (click)="select(tab)"
          (keydown)="onKeydown($event)"
        >
          <span>{{ tab.label }}</span>
          @if (tab.count !== undefined) {
            <span class="ht-count">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ht {
      display: flex;
      gap: var(--space-1);
      overflow-x: auto;
      scrollbar-width: none;
      border-bottom: 1px solid var(--border-glass);
    }
    .ht::-webkit-scrollbar { display: none; }
    .ht-tab {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      flex: none;
      margin-bottom: -1px;
      padding: var(--space-2) var(--space-3);
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: var(--text-md);
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .ht-tab:hover:not(:disabled) { color: var(--ink); }
    .ht-tab:disabled { opacity: 0.45; cursor: not-allowed; }
    .ht-tab:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; border-radius: var(--radius-xs); }
    .ht-tab.is-active { color: var(--ink); border-bottom-color: var(--primary); }
    .ht-count {
      min-width: 1.5em;
      padding: 0 var(--space-1-5);
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--primary) 14%, transparent);
      color: var(--ink);
      font-size: var(--text-xs);
      font-weight: 700;
      line-height: 1.6;
      text-align: center;
      transition:
        background-color var(--ui-dur) var(--ui-ease),
        color var(--ui-dur) var(--ui-ease);
    }
    .ht-tab.is-active .ht-count { background: var(--primary); color: var(--on-primary); }

    .ht--pill {
      display: inline-flex;
      max-width: 100%;
      padding: var(--space-1);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
    }
    .ht--pill .ht-tab {
      margin: 0;
      padding: var(--space-1-5) var(--space-3);
      border: 0;
      border-radius: var(--radius-pill);
    }
    .ht--pill .ht-tab.is-active {
      background: color-mix(in oklab, var(--primary) 18%, transparent);
    }
  `,
})
export class HeaderTabsComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly tabs = input<readonly HeaderTab[]>([]);
  /** Id of the selected tab. */
  readonly value = model('');
  readonly variant = input<'underline' | 'pill'>('underline');
  readonly label = input('');

  protected readonly defaultLabel = computed(() => {
    localeSignal();
    return t('headerTabs');
  });

  /** The selected tab takes the tab stop. Without a valid selection, the first enabled tab does. */
  protected readonly focusId = computed(() => {
    const tabs = this.tabs();
    const selected = tabs.find((tab) => tab.id === this.value() && !tab.disabled);
    return (selected ?? tabs.find((tab) => !tab.disabled))?.id ?? '';
  });

  protected select(tab: HeaderTab): void {
    if (tab.disabled || tab.id === this.value()) return;
    this.value.set(tab.id);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!isTabNavKey(event.key)) return;
    const tabs = this.tabs();
    const currentId = (event.target as HTMLElement).closest('[role="tab"]')?.getAttribute('data-id');
    const current = tabs.findIndex((tab) => tab.id === currentId);
    if (current < 0) return;
    event.preventDefault();
    const next = nextTabIndex(current, event.key, tabs);
    const target = tabs[next];
    if (!target || next === current) return;
    this.select(target);
    queueMicrotask(() => {
      this.host.nativeElement.querySelector<HTMLElement>(`[role="tab"][data-id="${CSS.escape(target.id)}"]`)?.focus();
    });
  }
}
