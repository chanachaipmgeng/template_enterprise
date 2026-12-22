import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { localeSignal, t } from '../../../core/i18n';
import { navForRole } from '../../../core/navigation';
import { SessionService } from '../../../core/session';
import { SHOWCASE_DEMOS } from '../../../features/showcase/demos';

export interface CommandItem {
  id: string;
  label: string;
  hint: string;
  route: string;
}

@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dlg class="palette" closedby="any" aria-labelledby="palette-title" (close)="onNativeClose()">
      <h2 id="palette-title">{{ copy().title }}</h2>
      <input
        #query
        class="palette__query"
        type="search"
        [value]="queryText()"
        [placeholder]="copy().placeholder"
        [attr.aria-label]="copy().title"
        (input)="onQuery($event)"
        (keydown)="onKey($event)"
      />
      <ul class="palette__list" role="listbox" [attr.aria-label]="copy().title">
        @for (item of filtered(); track item.id; let i = $index) {
          <li>
            <button
              type="button"
              role="option"
              [class.is-active]="i === activeIndex()"
              [attr.aria-selected]="i === activeIndex()"
              (click)="go(item)"
            >
              <strong>{{ item.label }}</strong>
              <span>{{ item.hint }}</span>
            </button>
          </li>
        } @empty {
          <li class="palette__empty">{{ copy().empty }}</li>
        }
      </ul>
    </dialog>
  `,
  styles: `
    :host { display: contents; }
    .palette {
      width: min(560px, calc(100vw - 32px));
      margin: 12vh auto auto;
      padding: var(--space-4);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel, 24px);
      background: var(--surface-glass-strong);
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
      color: var(--ink);
      box-shadow: var(--shadow-floating);
      overscroll-behavior: contain;
      opacity: 0;
      transition-property: opacity, transform, display, overlay;
      transition-duration: calc(var(--ui-dur) * 1.2);
      transition-timing-function: var(--ui-ease);
      transition-behavior: allow-discrete;
    }
    .palette[open] {
      opacity: 1;
      @starting-style { opacity: 0; }
    }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .palette { transform: translateY(10px) scale(0.98); }
      :host-context(html:not([data-motion='reduce'])) .palette[open] {
        transform: none;
        @starting-style { transform: translateY(10px) scale(0.98); }
      }
    }
    :host-context(html[data-motion='full']) .palette { transform: translateY(10px) scale(0.98); }
    :host-context(html[data-motion='full']) .palette[open] {
      transform: none;
      @starting-style { transform: translateY(10px) scale(0.98); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .palette,
      :host-context(html:not([data-motion='full'])) .palette::backdrop {
        transition-duration: var(--ui-dur-press);
      }
    }
    .palette::backdrop {
      background: color-mix(in srgb, var(--scrim) 0%, transparent);
      overflow: hidden;
      overscroll-behavior: contain;
      transition-property: background-color, display, overlay;
      transition-duration: calc(var(--ui-dur) * 1.2);
      transition-timing-function: ease-out;
      transition-behavior: allow-discrete;
    }
    .palette[open]::backdrop {
      background: color-mix(in srgb, var(--scrim) 55%, transparent);
      @starting-style {
        background: color-mix(in srgb, var(--scrim) 0%, transparent);
      }
    }
    h2 { margin: 0 0 var(--space-3); font-size: var(--text-lg); }
    .palette__query {
      width: 100%;
      min-height: 40px;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-sm, 10px);
      border: 1px solid var(--line);
      background: var(--paper);
      color: var(--ink);
      font: inherit;
    }
    .palette__list {
      list-style: none;
      margin: var(--space-3) 0 0;
      padding: 0;
      max-height: 360px;
      overflow: auto;
    }
    .palette__list button {
      width: 100%;
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-2-5) var(--space-3);
      border: 0;
      border-radius: var(--radius-sm, 10px);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: background-color var(--ui-dur) var(--ui-ease);
    }
    .palette__list button.is-active,
    .palette__list button:hover {
      background: color-mix(in srgb, var(--primary) 12%, transparent);
    }
    .palette__list span { color: var(--muted); font-size: var(--text-sm); }
    .palette__empty { padding: var(--space-4) var(--space-2); color: var(--muted); }
  `,
})
export class CommandPaletteComponent {
  readonly open = input(false);
  readonly closed = output<void>();

  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dlg');
  private readonly queryInput = viewChild<ElementRef<HTMLInputElement>>('query');

  protected readonly queryText = signal('');
  protected readonly activeIndex = signal(0);
  private readonly catalogItems = signal<CommandItem[]>([]);
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('commandPalette'),
      placeholder: t('palettePlaceholder'),
      empty: t('paletteEmpty'),
    };
  });

  protected readonly items = computed<CommandItem[]>(() => {
    localeSignal();
    const nav = navForRole(this.session.role()).flatMap((section) =>
      section.items.map((item) => ({
        id: `nav-${item.id}`,
        label: item.text,
        hint: t('palettePage'),
        route: item.route,
      })),
    );
    const showcase = SHOWCASE_DEMOS.map((demo) => ({
      id: `show-${demo.id}`,
      label: demo.label,
      hint: t('paletteShowcase'),
      route: `/showcase/${demo.id}`,
    }));
    return [...nav, ...showcase, ...this.catalogItems().map((item) => ({ ...item, hint: t('paletteCatalog') }))];
  });

  protected readonly filtered = computed(() => {
    const q = this.queryText().trim().toLowerCase();
    const list = this.items();
    if (!q) return list.slice(0, 12);
    return list.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(q)).slice(0, 20);
  });

  constructor() {
    effect(() => {
      const el = this.dialog()?.nativeElement;
      if (!el) return;
      if (this.open() && !el.open) {
        this.queryText.set('');
        this.activeIndex.set(0);
        el.showModal();
        queueMicrotask(() => this.queryInput()?.nativeElement.focus());
        void this.loadCatalog();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
  }

  protected onQuery(event: Event): void {
    this.queryText.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    const list = this.filtered();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.min(list.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = list[this.activeIndex()];
      if (item) this.go(item);
    }
  }

  protected go(item: CommandItem): void {
    this.dialog()?.nativeElement.close();
    void this.router.navigateByUrl(item.route);
  }

  protected onNativeClose(): void {
    if (this.open()) this.closed.emit();
  }

  private async loadCatalog(): Promise<void> {
    if (this.catalogItems().length) return;
    const registry = await import('../../../features/catalog/sf-catalog.registry');
    this.catalogItems.set(
      registry.SF_CATALOG.map((entry) => ({
        id: `cat-${entry.id}`,
        label: entry.label,
        hint: 'คอมโพเนนต์',
        route: `/catalog/${entry.id}`,
      })),
    );
  }
}
