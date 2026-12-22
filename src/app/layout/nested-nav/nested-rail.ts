import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { NavGroup } from '../../core/navigation';

export interface NestedRailLabels {
  nav: string;
  lock: string;
  signOut: string;
  toggle: string;
}

/**
 * Layer 1 of the nested sidebar: a fixed icon rail. Clicking an icon browses that group in layer 2.
 * The pill slides with CSS only (`--i` times the row height), so it follows without any measuring.
 */
@Component({
  selector: 'app-nested-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="nest-rail__mark"><ng-content /></div>
    <nav class="nest-rail__groups" [attr.aria-label]="labels().nav">
      <div class="nest-rail__list" [class.is-lit]="mainIndex() >= 0" [style.--i]="mainIndex()">
        <span class="nest-rail__pill" aria-hidden="true"></span>
        @for (group of main(); track group.id) {
          <button
            type="button"
            class="nest-rail__btn"
            [class.is-browsed]="group.id === browsedGroupId()"
            [class.is-current]="group.id === activeGroupId()"
            [attr.aria-label]="group.text"
            [attr.aria-current]="group.id === activeGroupId() ? 'page' : null"
            [attr.aria-controls]="panelId()"
            [attr.aria-expanded]="group.id === browsedGroupId() && !collapsed()"
            [title]="group.text"
            (click)="browse.emit(group.id)"
          >
            <span [class]="group.iconCss" aria-hidden="true"></span>
          </button>
        }
      </div>
      <div class="nest-rail__list is-pinned" [class.is-lit]="pinnedIndex() >= 0" [style.--i]="pinnedIndex()">
        <span class="nest-rail__pill" aria-hidden="true"></span>
        @for (group of pinned(); track group.id) {
          <button
            type="button"
            class="nest-rail__btn"
            [class.is-browsed]="group.id === browsedGroupId()"
            [class.is-current]="group.id === activeGroupId()"
            [attr.aria-label]="group.text"
            [attr.aria-current]="group.id === activeGroupId() ? 'page' : null"
            [attr.aria-controls]="panelId()"
            [title]="group.text"
            (click)="browse.emit(group.id)"
          >
            <span [class]="group.iconCss" aria-hidden="true"></span>
          </button>
        }
      </div>
    </nav>
    <div class="nest-rail__tools">
      <button type="button" class="nest-rail__btn is-tool" [attr.aria-label]="labels().lock" [title]="labels().lock" (click)="lockRequested.emit()">
        <span class="e-icons e-lock" aria-hidden="true"></span>
      </button>
      <button type="button" class="nest-rail__btn is-tool" [attr.aria-label]="labels().signOut" [title]="labels().signOut" (click)="signOutRequested.emit()">
        <span class="e-icons e-export" aria-hidden="true"></span>
      </button>
      <button
        type="button"
        class="nest-rail__btn is-tool nest-rail__toggle"
        [class.is-collapsed]="collapsed()"
        [attr.aria-label]="labels().toggle"
        [attr.aria-expanded]="!collapsed()"
        [attr.aria-controls]="panelId()"
        [title]="labels().toggle + ' ( [ / Ctrl+B )'"
        (click)="toggleRequested.emit()"
      >
        <span class="e-icons e-chevron-left" aria-hidden="true"></span>
      </button>
    </div>
  `,
  styles: `
    :host {
      flex: none;
      width: var(--nest-rail);
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4) 0 var(--space-3);
      box-sizing: border-box;
      color: var(--nav-ink-muted);
      border-right: 1px solid color-mix(in srgb, var(--nav-ink) 10%, transparent);
    }
    .nest-rail__mark { flex: none; display: grid; place-items: center; min-height: 32px; }
    .nest-rail__groups {
      flex: 1 1 auto;
      min-height: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      overflow-y: auto;
      scrollbar-width: none;
    }
    .nest-rail__list {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: calc(var(--nest-row) - var(--nest-btn));
    }
    .nest-rail__pill {
      position: absolute;
      inset-inline: 0;
      top: 0;
      height: var(--nest-btn);
      border-radius: var(--radius-nested);
      background: var(--nav-pill);
      opacity: 0;
      pointer-events: none;
      transform: translateY(calc(var(--i, 0) * var(--nest-row)));
      transition:
        transform 520ms var(--ease-spring-soft),
        opacity var(--ui-dur) ease;
    }
    .nest-rail__list.is-lit .nest-rail__pill { opacity: 1; }
    .nest-rail__btn {
      position: relative;
      z-index: 1;
      width: var(--nest-btn);
      height: var(--nest-btn);
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: var(--radius-nested);
      font-size: var(--text-lg);
      color: var(--nav-ink-muted);
      background: transparent;
      cursor: pointer;
      transition: color var(--ui-dur) var(--ui-ease-layout), background-color var(--ui-dur) var(--ui-ease-layout);
    }
    .nest-rail__btn:hover { color: var(--nav-ink); background: color-mix(in srgb, var(--nav-ink) 8%, transparent); }
    .nest-rail__btn.is-browsed { color: var(--nav-ink); background: transparent; }
    .nest-rail__btn:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--nav-ink) 72%, transparent);
      outline-offset: 2px;
    }
    /* The group that owns the current page keeps a dot even while another group is open in layer 2. */
    .nest-rail__btn.is-current:not(.is-browsed)::after {
      content: '';
      position: absolute;
      right: var(--space-1-5);
      top: var(--space-1-5);
      width: 6px;
      height: 6px;
      border-radius: var(--radius-pill);
      background: var(--primary-bright);
    }
    .nest-rail__tools {
      flex: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding-top: var(--space-3);
      border-top: 1px solid color-mix(in srgb, var(--nav-ink) 12%, transparent);
      width: calc(var(--nest-btn) + var(--space-3));
    }
    .nest-rail__btn.is-tool { font-size: var(--text-md); }
    .nest-rail__toggle .e-icons { transition: transform var(--ui-dur-layout) var(--ui-ease-layout); }
    .nest-rail__toggle.is-collapsed .e-icons { transform: rotate(180deg); }
    @media (prefers-reduced-motion: reduce) {
      .nest-rail__pill, .nest-rail__toggle .e-icons { transition: none; }
    }
    :host-context(html[data-motion='reduce']) .nest-rail__pill,
    :host-context(html[data-motion='reduce']) .nest-rail__toggle .e-icons { transition: none; }
  `,
})
export class NestedRail {
  readonly groups = input.required<readonly NavGroup[]>();
  /** The group that owns the current URL. */
  readonly activeGroupId = input('');
  /** The group whose links are showing in layer 2. */
  readonly browsedGroupId = input('');
  readonly collapsed = input(false);
  readonly panelId = input('nest-panel');
  readonly labels = input.required<NestedRailLabels>();

  readonly browse = output<string>();
  readonly lockRequested = output<void>();
  readonly signOutRequested = output<void>();
  readonly toggleRequested = output<void>();

  protected readonly main = computed(() => this.groups().filter((group) => !group.pinned));
  protected readonly pinned = computed(() => this.groups().filter((group) => group.pinned));
  protected readonly mainIndex = computed(() => this.main().findIndex((group) => group.id === this.browsedGroupId()));
  protected readonly pinnedIndex = computed(() => this.pinned().findIndex((group) => group.id === this.browsedGroupId()));
}
