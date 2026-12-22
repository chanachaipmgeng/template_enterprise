import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';
import { nextFocusIndex } from './modal-model';

export interface ModalNavItem {
  id: string;
  label: string;
  glyph?: ListGlyphName;
}

export interface ModalNavGroup {
  id: string;
  label: string;
  items: readonly ModalNavItem[];
}

let nextNavId = 1;

/**
 * Sidebar of a modal: the signed-in person on top, then groups of vertical tabs. It is a tab list, so the arrow keys
 * move and select, and the page shows the matching panel with `role="tabpanel"` and `aria-labelledby="{idPrefix}-{id}"`.
 * Below 640px it becomes a horizontal strip above the panel.
 */
@Component({
  selector: 'app-modal-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, PersonAvatarComponent],
  template: `
    <nav class="mn" [attr.aria-label]="label()">
      @if (userName()) {
        <div class="mn-user">
          <app-person-avatar [personId]="userId()" [name]="userName()" size="md" />
          <span class="mn-who">
            <span class="mn-name">{{ userName() }}</span>
            @if (userEmail()) {
              <span class="mn-mail">{{ userEmail() }}</span>
            }
          </span>
        </div>
      }
      <div class="mn-tabs" role="tablist" aria-orientation="vertical">
        @for (group of groups(); track group.id) {
          <p class="mn-group ui-eyebrow">{{ group.label }}</p>
          @for (item of group.items; track item.id) {
            <button
              type="button"
              role="tab"
              class="mn-tab ui-motion ui-press"
              [id]="idPrefix() + '-' + item.id"
              [attr.aria-selected]="item.id === value()"
              [attr.aria-controls]="idPrefix() + '-panel'"
              [tabindex]="item.id === value() ? 0 : -1"
              [class.is-active]="item.id === value()"
              (click)="value.set(item.id)"
              (keydown)="onKeydown($event)"
            >
              @if (item.glyph) {
                <app-list-glyph [name]="item.glyph" />
              }
              <span>{{ item.label }}</span>
            </button>
          }
        }
      </div>
    </nav>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .mn { display: grid; gap: var(--space-3); align-content: start; padding: var(--space-4) var(--space-3); }
    .mn-user { display: flex; align-items: center; gap: var(--space-2-5); padding: 0 var(--space-2) var(--space-3); border-bottom: 1px solid var(--line); }
    .mn-who { display: grid; min-width: 0; }
    .mn-name { overflow: hidden; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
    .mn-mail { overflow: hidden; color: var(--muted); font-size: var(--text-xs); text-overflow: ellipsis; white-space: nowrap; }
    .mn-tabs { display: grid; gap: var(--space-0-5); }
    .mn-group { margin: var(--space-2) var(--space-2) var(--space-1); }
    .mn-group:first-child { margin-top: 0; }
    .mn-tab {
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      width: 100%;
      padding: var(--space-2) var(--space-2-5);
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      text-align: start;
      cursor: pointer;
    }
    .mn-tab::before {
      content: '';
      position: absolute;
      inset-block: 8px;
      inset-inline-start: 0;
      width: 3px;
      border-radius: var(--radius-pill);
      background: var(--primary-bright);
      transform: scaleY(0);
      transition: transform var(--ui-dur) var(--ui-ease);
    }
    .mn-tab:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); color: var(--ink); }
    .mn-tab.is-active { background: color-mix(in srgb, var(--primary-bright) 14%, transparent); color: var(--ink); }
    .mn-tab.is-active::before { transform: scaleY(1); }
    .mn-tab:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; }
    @media (max-width: 640px) {
      .mn { padding: var(--space-3); }
      .mn-user { padding-bottom: var(--space-2); }
      .mn-tabs { display: flex; gap: var(--space-1); overflow-x: auto; padding-bottom: var(--space-1); }
      .mn-group { display: none; }
      .mn-tab { flex: none; width: auto; white-space: nowrap; }
      .mn-tab::before { inset-block: auto 0; inset-inline: 10px; width: auto; height: 3px; transform: scaleX(0); }
      .mn-tab.is-active::before { transform: scaleX(1); }
    }
  `,
})
export class ModalNavComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly uid = nextNavId++;

  readonly groups = input.required<readonly ModalNavGroup[]>();
  /** Id of the selected item. */
  readonly value = model('');
  readonly label = input('');
  readonly userId = input('');
  readonly userName = input('');
  readonly userEmail = input('');
  /** Prefix of the tab ids, so the page can point `aria-labelledby` at the active tab. */
  readonly idPrefix = input(`mn-${this.uid}`);

  private readonly flat = computed(() => this.groups().flatMap((group) => group.items));

  protected onKeydown(event: KeyboardEvent): void {
    const items = this.flat();
    const current = items.findIndex((item) => item.id === this.value());
    const next = nextFocusIndex(current, items.length, event.key);
    if (next === current || next < 0) return;
    event.preventDefault();
    const item = items[next]!;
    this.value.set(item.id);
    queueMicrotask(() => this.host.nativeElement.querySelector<HTMLElement>(`#${CSS.escape(`${this.idPrefix()}-${item.id}`)}`)?.focus());
  }
}
