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
      <h2 id="palette-title">ค้นหาหน้าและคอมโพเนนต์</h2>
      <input
        #query
        class="palette__query"
        type="search"
        [value]="queryText()"
        placeholder="พิมพ์ชื่อหน้า หรือชื่อคอมโพเนนต์"
        aria-label="ค้นหาหน้าและคอมโพเนนต์"
        (input)="onQuery($event)"
        (keydown)="onKey($event)"
      />
      <ul class="palette__list" role="listbox" aria-label="ผลการค้นหา">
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
          <li class="palette__empty">ไม่พบรายการที่ตรงกับคำค้น</li>
        }
      </ul>
    </dialog>
  `,
  styles: `
    :host { display: contents; }
    .palette {
      width: min(560px, calc(100vw - 32px));
      margin: 12vh auto auto;
      padding: 16px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel, 24px);
      background: var(--surface);
      color: var(--ink);
      box-shadow: var(--shadow-floating);
      overscroll-behavior: contain;
    }
    .palette::backdrop {
      background: color-mix(in srgb, #020617 55%, transparent);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    h2 { margin: 0 0 12px; font-size: 16px; }
    .palette__query {
      width: 100%;
      min-height: 40px;
      padding: 8px 12px;
      border-radius: var(--radius-sm, 10px);
      border: 1px solid var(--line);
      background: var(--paper);
      color: var(--ink);
      font: inherit;
    }
    .palette__list {
      list-style: none;
      margin: 12px 0 0;
      padding: 0;
      max-height: 360px;
      overflow: auto;
    }
    .palette__list button {
      width: 100%;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border: 0;
      border-radius: var(--radius-sm, 10px);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .palette__list button.is-active,
    .palette__list button:hover {
      background: color-mix(in srgb, var(--primary) 12%, transparent);
    }
    .palette__list span { color: var(--muted); font-size: 12px; }
    .palette__empty { padding: 16px 8px; color: var(--muted); }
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

  protected readonly items = computed<CommandItem[]>(() => {
    const nav = navForRole(this.session.role()).flatMap((section) =>
      section.items.map((item) => ({
        id: `nav-${item.id}`,
        label: item.text,
        hint: 'หน้า',
        route: item.route,
      })),
    );
    const showcase = SHOWCASE_DEMOS.map((demo) => ({
      id: `show-${demo.id}`,
      label: demo.label,
      hint: 'จอตัวอย่าง',
      route: `/showcase/${demo.id}`,
    }));
    return [...nav, ...showcase, ...this.catalogItems()];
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
