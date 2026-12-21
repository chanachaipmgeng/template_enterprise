import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfTextboxComponent } from '../../sf/sf-textbox/sf-textbox';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';
import { groupSearch, highlightParts, type SearchItem, type TextPart } from './search-model';

let nextId = 0;

/** What variants get in their `headerTpl`, `emptyTpl`, `footerTpl` and `actionTpl` templates. */
export interface SearchPopupContext {
  $implicit: SearchItem | null;
  query: string;
  count: number;
  clear: () => void;
  close: () => void;
}

/**
 * Search field with a result popup (ARIA 1.2 combobox + listbox). Callers pass already-filtered `options`;
 * the popup owns focus, keyboard, open state and row rendering. Focus stays in the input, rows are
 * reached with `aria-activedescendant`.
 */
@Component({
  selector: 'app-search-popup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, SfTextboxComponent, PersonAvatarComponent],
  template: `
    <div class="sp" role="presentation" (keydown)="onKey($event)" (click)="openPanel()" (focusout)="onFocusOut($event)">
      <app-sf-textbox
        prependIcon="e-icons e-search"
        [showClearButton]="true"
        [placeholder]="placeholder() || defaultPlaceholder()"
        [value]="value()"
        (valueChange)="onValue($event)"
        (focus)="onFocus()"
      />
      @if (panelOpen()) {
        <div class="ui-search-panel" [id]="panelId">
          @if (headerTpl(); as header) {
            <div class="ui-search-head">
              <ng-container [ngTemplateOutlet]="header" [ngTemplateOutletContext]="context(null)" />
            </div>
          }
          @if (flat().length) {
            <ul class="ui-search-list" role="listbox" [id]="listId" [attr.aria-label]="listLabel()">
              @for (block of blocks(); track block.group) {
                @if (block.group) {
                  <li class="ui-search-group" role="presentation">{{ block.group }}</li>
                }
                @for (entry of block.entries; track entry.item.id) {
                  <li class="ui-search-row" role="presentation">
                    <button
                      type="button"
                      role="option"
                      tabindex="-1"
                      class="ui-search-option"
                      [class.is-active]="entry.index === activeIndex()"
                      [id]="optionId(entry.index)"
                      [attr.aria-selected]="entry.index === activeIndex()"
                      (mousedown)="$event.preventDefault()"
                      (click)="pick(entry.item)"
                    >
                      @if (entry.item.personName) {
                        <span class="ui-search-lead">
                          <app-person-avatar [personId]="entry.item.id" [name]="entry.item.personName" size="sm" />
                        </span>
                      } @else if (entry.item.iconCss) {
                        <span class="ui-search-lead">
                          <span class="ui-search-icon"><span [class]="entry.item.iconCss" aria-hidden="true"></span></span>
                        </span>
                      }
                      <span class="ui-search-text">
                        <span class="ui-search-title">
                          @for (part of parts(entry.item.label); track $index) {
                            @if (part.hit) {
                              <mark class="ui-search-hit">{{ part.text }}</mark>
                            } @else {
                              <span>{{ part.text }}</span>
                            }
                          }
                        </span>
                        @if (entry.item.subtitle) {
                          <span class="ui-search-sub">
                            @for (part of parts(entry.item.subtitle); track $index) {
                              @if (part.hit) {
                                <mark class="ui-search-hit">{{ part.text }}</mark>
                              } @else {
                                <span>{{ part.text }}</span>
                              }
                            }
                          </span>
                        }
                      </span>
                    </button>
                    @if (actionTpl(); as action) {
                      <ng-container [ngTemplateOutlet]="action" [ngTemplateOutletContext]="context(entry.item)" />
                    }
                  </li>
                }
              }
            </ul>
          } @else if (emptyTpl(); as empty) {
            <ng-container [ngTemplateOutlet]="empty" [ngTemplateOutletContext]="context(null)" />
          } @else {
            <p class="ui-search-empty-text">{{ noResultText() }}</p>
          }
          @if (footerTpl(); as footer) {
            <div class="ui-search-foot">
              <ng-container [ngTemplateOutlet]="footer" [ngTemplateOutletContext]="context(null)" />
            </div>
          }
        </div>
      }
      <p class="sp-live" aria-live="polite">{{ liveText() }}</p>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sp { position: relative; }
    .sp-live {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
    }
  `,
})
export class SearchPopupComponent implements AfterViewInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private inputTimer: ReturnType<typeof setTimeout> | undefined;

  readonly value = model('');
  /** Results in display order (already filtered). */
  readonly options = input<readonly SearchItem[]>([]);
  readonly placeholder = input('');
  /** Group rows under `SearchItem.group` headings. */
  readonly grouped = input(false);
  /** Puts the picked label into the field. */
  readonly fillOnPick = input(true);
  readonly openOnFocus = input(true);
  /** Show the empty panel when the field has text and nothing matches. */
  readonly showEmpty = input(true);
  /** Show the panel even with an empty field (recent searches, suggestions). */
  readonly showWhenBlank = input(true);
  readonly debounce = input(250);
  readonly headerTpl = input<TemplateRef<SearchPopupContext> | undefined>(undefined);
  readonly emptyTpl = input<TemplateRef<SearchPopupContext> | undefined>(undefined);
  readonly footerTpl = input<TemplateRef<SearchPopupContext> | undefined>(undefined);
  /** Rendered beside each row, outside the option button (for example a remove button). */
  readonly actionTpl = input<TemplateRef<SearchPopupContext> | undefined>(undefined);

  readonly picked = output<SearchItem>();
  /** Enter with no highlighted row. */
  readonly submitted = output<string>();
  /** Fires after a pause in typing. */
  readonly searched = output<string>();
  /** Shift+Delete on a highlighted row (the keyboard way to drop a recent search). */
  readonly removed = output<SearchItem>();

  private readonly uid = `sp-${nextId++}`;
  protected readonly panelId = `${this.uid}-panel`;
  protected readonly listId = `${this.uid}-list`;
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(-1);
  private readonly inputEl = signal<HTMLInputElement | null>(null);

  protected readonly defaultPlaceholder = computed(() => {
    localeSignal();
    return t('searchPlaceholder');
  });
  protected readonly listLabel = computed(() => {
    localeSignal();
    return t('searchResults');
  });
  protected readonly noResultText = computed(() => {
    localeSignal();
    return t('searchNoResultTitle');
  });

  private readonly grouping = computed(() => {
    const items = this.options();
    if (this.grouped()) return groupSearch(items);
    return {
      blocks: [{ group: '', entries: items.map((item, index) => ({ item, index })) }],
      flat: [...items],
    };
  });
  protected readonly blocks = computed(() => this.grouping().blocks);
  protected readonly flat = computed(() => this.grouping().flat);

  protected readonly panelOpen = computed(() => {
    if (!this.open()) return false;
    const typed = this.value().trim() !== '';
    if (this.flat().length > 0) return typed || this.showWhenBlank();
    return typed && this.showEmpty();
  });

  protected readonly liveText = computed(() => {
    localeSignal();
    if (!this.panelOpen() || !this.value().trim()) return '';
    return t('searchResultsCount').replace('{n}', String(this.flat().length));
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.searchTimer);
      clearTimeout(this.inputTimer);
    });
    // Keep the active row in view while arrowing through a long list.
    effect(() => {
      const index = this.activeIndex();
      if (index < 0) return;
      queueMicrotask(() => document.getElementById(this.optionId(index))?.scrollIntoView({ block: 'nearest' }));
    });
    // Combobox semantics live on the real <input> that Syncfusion renders.
    effect(() => {
      const el = this.inputEl();
      if (!el) return;
      const expanded = this.panelOpen();
      const active = this.activeIndex();
      el.setAttribute('role', 'combobox');
      el.setAttribute('aria-autocomplete', 'list');
      el.setAttribute('aria-haspopup', 'listbox');
      el.setAttribute('aria-expanded', String(expanded));
      el.setAttribute('autocomplete', 'off');
      el.setAttribute('aria-label', this.placeholder() || this.defaultPlaceholder());
      if (expanded && this.flat().length) el.setAttribute('aria-controls', this.listId);
      else el.removeAttribute('aria-controls');
      if (expanded && active >= 0) el.setAttribute('aria-activedescendant', this.optionId(active));
      else el.removeAttribute('aria-activedescendant');
    });
  }

  ngAfterViewInit(): void {
    this.findInput(0);
  }

  @HostListener('document:pointerdown', ['$event'])
  protected onOutside(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  /** Keyboard or programmatic focus moving to another control closes the list; a null target (scrollbar drag) does not. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) this.close();
  }

  protected optionId(index: number): string {
    return `${this.uid}-opt-${index}`;
  }

  protected parts(text: string): TextPart[] {
    return highlightParts(text, this.value());
  }

  protected context(item: SearchItem | null): SearchPopupContext {
    return {
      $implicit: item,
      query: this.value(),
      count: this.flat().length,
      clear: () => this.clear(),
      close: () => this.close(),
    };
  }

  protected onFocus(): void {
    if (this.openOnFocus()) this.openPanel();
  }

  openPanel(): void {
    this.open.set(true);
  }

  protected onValue(next: string): void {
    if (next === this.value()) return;
    this.value.set(next);
    this.activeIndex.set(-1);
    this.open.set(true);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.searched.emit(next), this.debounce());
  }

  protected pick(item: SearchItem): void {
    if (this.fillOnPick()) this.value.set(item.label);
    this.close();
    this.picked.emit(item);
  }

  protected onKey(event: KeyboardEvent): void {
    const count = this.flat().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.panelOpen()) {
          this.open.set(true);
          return;
        }
        if (!count) return;
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const current = this.activeIndex();
        const next = current < 0 ? (step === 1 ? 0 : count - 1) : (current + step + count) % count;
        this.activeIndex.set(next);
        return;
      }
      case 'Delete': {
        const item = event.shiftKey && this.panelOpen() ? this.flat()[this.activeIndex()] : undefined;
        if (item) {
          event.preventDefault();
          this.removed.emit(item);
        }
        return;
      }
      case 'Home':
      case 'End':
        if (this.panelOpen() && this.activeIndex() >= 0) {
          event.preventDefault();
          this.activeIndex.set(event.key === 'Home' ? 0 : count - 1);
        }
        return;
      case 'Enter': {
        const item = this.panelOpen() ? this.flat()[this.activeIndex()] : undefined;
        if (item) {
          event.preventDefault();
          this.pick(item);
        } else if (this.value().trim()) {
          event.preventDefault();
          this.submitted.emit(this.value().trim());
          this.close();
        }
        return;
      }
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        }
        return;
      case 'Tab':
        this.close();
        return;
    }
  }

  protected clear(): void {
    this.value.set('');
    this.activeIndex.set(-1);
    this.searched.emit('');
    this.inputEl()?.focus();
  }

  protected close(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }

  private findInput(attempt: number): void {
    const el = this.host.nativeElement.querySelector('input');
    if (el) {
      this.inputEl.set(el);
      return;
    }
    // The Syncfusion textbox renders its input a moment after the view is created.
    if (attempt < 20) this.inputTimer = setTimeout(() => this.findInput(attempt + 1), 50);
  }
}
