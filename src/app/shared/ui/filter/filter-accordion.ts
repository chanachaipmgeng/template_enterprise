import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { FilterFieldsComponent, type FilterFieldChange } from './filter-fields';
import { activeCount, type FilterSection, type FilterValues } from './filter-model';

let nextUid = 0;

/**
 * Collapsible sections of filter fields. Each header shows how many fields inside are set.
 * `forceOpen` keeps sections open while something (like a search) wants to show their content.
 */
@Component({
  selector: 'app-filter-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFieldsComponent],
  template: `
    <div class="fa">
      @for (section of sections(); track section.id) {
        <section class="fa-item" [class.is-open]="isOpen(section.id)">
          <h3 class="fa-h">
            <button
              type="button"
              class="fa-btn ui-motion"
              [id]="uid + '-b-' + section.id"
              [attr.aria-expanded]="isOpen(section.id)"
              [attr.aria-controls]="uid + '-p-' + section.id"
              (click)="toggle(section.id)"
            >
              <span class="fa-label">{{ section.label }}</span>
              @if (chosen(section) > 0) {
                <span class="fa-badge" [attr.aria-label]="chosen(section) + ' ' + copy().active">{{ chosen(section) }}</span>
              }
              <svg class="fa-chev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </h3>
          <div
            class="fa-panel"
            role="region"
            [id]="uid + '-p-' + section.id"
            [attr.aria-labelledby]="uid + '-b-' + section.id"
            [attr.inert]="isOpen(section.id) ? null : ''"
          >
            <div class="fa-inner">
              <app-filter-fields [fields]="section.fields" [values]="values()" (fieldChange)="fieldChange.emit($event)" />
            </div>
          </div>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fa { display: grid; }
    .fa-item { border-bottom: 1px solid var(--border-glass); }
    .fa-item:last-child { border-bottom: 0; }
    .fa-h { margin: 0; font-size: inherit; }
    .fa-btn {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      width: 100%;
      padding: var(--space-3) var(--space-1);
      border: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      text-align: start;
      cursor: pointer;
    }
    .fa-btn:hover { color: var(--primary-bright); }
    .fa-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; border-radius: var(--radius-nested); }
    .fa-label { flex: 1 1 auto; min-width: 0; }
    .fa-badge {
      min-width: 20px;
      padding: 0 var(--space-1);
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-size: var(--text-xs);
      line-height: 20px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .fa-chev { flex: none; width: 18px; height: 18px; color: var(--muted); transition: transform var(--ui-dur) var(--ui-ease); }
    .is-open .fa-chev { transform: rotate(180deg); }
    .fa-panel { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows var(--ui-dur) var(--ui-ease), visibility 0s linear var(--ui-dur); }
    .is-open .fa-panel { grid-template-rows: 1fr; visibility: visible; transition-delay: 0s; }
    .fa-inner { min-height: 0; overflow: hidden; }
    .fa-inner > * { display: block; padding: 0 var(--space-1) var(--space-3); }
  `,
})
export class FilterAccordionComponent {
  readonly sections = input.required<readonly FilterSection[]>();
  readonly values = input<FilterValues>({});
  /** When false, opening one section closes the others. */
  readonly multiple = input(true);
  readonly forceOpen = input<readonly string[]>([]);

  readonly fieldChange = output<FilterFieldChange>();

  protected readonly uid = `fa${nextUid++}`;
  private readonly open = linkedSignal<string[]>(() => this.sections().filter((section) => section.open).map((section) => section.id));

  protected readonly copy = computed(() => {
    localeSignal();
    return { active: t('filterActive') };
  });

  protected isOpen(id: string): boolean {
    return this.forceOpen().includes(id) || this.open().includes(id);
  }

  protected chosen(section: FilterSection): number {
    return activeCount(section.fields, this.values());
  }

  protected toggle(id: string): void {
    const isOpen = this.open().includes(id);
    if (this.multiple()) {
      this.open.update((list) => (isOpen ? list.filter((entry) => entry !== id) : [...list, id]));
    } else {
      this.open.set(isOpen ? [] : [id]);
    }
  }
}
