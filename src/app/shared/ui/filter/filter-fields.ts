import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import {
  moveRange,
  percentOf,
  rangeMax,
  rangeMin,
  toggleId,
  type FilterFieldDef,
  type FilterOption,
  type FilterValue,
  type FilterValues,
} from './filter-model';

export interface FilterFieldChange {
  id: string;
  value: FilterValue;
}

let nextUid = 0;

/**
 * Renders a list of filter fields from their definitions: dropdown, tag chips, checkboxes, radios, switch,
 * range slider (one or two handles), date and search. It holds no state; the parent passes `values` and listens to `fieldChange`.
 */
@Component({
  selector: 'app-filter-fields',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ff">
      @for (def of fields(); track def.id) {
        @switch (def.kind) {
          @case ('select') {
            <div class="ff-field">
              <label class="ff-label" [class.ff-hidden]="def.hideLabel" [for]="fid(def)">{{ def.label }}</label>
              <select class="e-input ff-select" [id]="fid(def)" (change)="onSelect(def, $event)">
                <option value="" [selected]="!text(def)">{{ def.placeholder || copy().pick }}</option>
                @for (opt of def.options; track opt.id) {
                  <option [value]="opt.id" [selected]="opt.id === text(def)">{{ opt.label }}</option>
                }
              </select>
            </div>
          }
          @case ('date') {
            <div class="ff-field">
              <label class="ff-label" [class.ff-hidden]="def.hideLabel" [for]="fid(def)">{{ def.label }}</label>
              <input type="date" class="e-input ff-input" [id]="fid(def)" [value]="text(def)" (change)="onText(def, $event)" />
            </div>
          }
          @case ('search') {
            <div class="ff-field">
              <label class="ff-label" [class.ff-hidden]="def.hideLabel" [for]="fid(def)">{{ def.label }}</label>
              <div class="ff-search">
                <svg class="ff-search-ico" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7" />
                  <path d="m13.2 13.2 3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                </svg>
                <input
                  type="search"
                  class="e-input ff-input ff-search-input"
                  [id]="fid(def)"
                  [value]="text(def)"
                  [attr.placeholder]="def.placeholder || null"
                  (input)="onText(def, $event)"
                />
              </div>
            </div>
          }
          @case ('tags') {
            <fieldset class="ff-group">
              <legend class="ff-label" [class.ff-hidden]="def.hideLabel">{{ def.label }}</legend>
              <div class="ff-tags">
                @for (opt of def.options; track opt.id) {
                  <button
                    type="button"
                    class="ff-tag ui-motion ui-press"
                    [class.is-on]="list(def).includes(opt.id)"
                    [attr.aria-pressed]="list(def).includes(opt.id)"
                    (click)="toggle(def, opt)"
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
            </fieldset>
          }
          @case ('checks') {
            <fieldset class="ff-group">
              <legend class="ff-label" [class.ff-hidden]="def.hideLabel">{{ def.label }}</legend>
              <div class="ff-list">
                @for (opt of def.options; track opt.id) {
                  <label class="ff-choice">
                    <input type="checkbox" [checked]="list(def).includes(opt.id)" (change)="toggle(def, opt)" />
                    <span class="ff-choice-text">{{ opt.label }}</span>
                    @if (opt.count !== undefined) {
                      <span class="ff-count">{{ opt.count }}</span>
                    }
                  </label>
                }
              </div>
            </fieldset>
          }
          @case ('radio') {
            <fieldset class="ff-group">
              <legend class="ff-label" [class.ff-hidden]="def.hideLabel">{{ def.label }}</legend>
              <div class="ff-list">
                @for (opt of def.options; track opt.id) {
                  <label class="ff-choice">
                    <input type="radio" [name]="fid(def)" [value]="opt.id" [checked]="opt.id === text(def)" (change)="pick(def, opt.id)" />
                    <span class="ff-choice-text">{{ opt.label }}</span>
                    @if (opt.count !== undefined) {
                      <span class="ff-count">{{ opt.count }}</span>
                    }
                  </label>
                }
              </div>
            </fieldset>
          }
          @case ('switch') {
            <div class="ff-field ff-switch-row">
              <span class="ff-switch-text">
                <span class="ff-label" [id]="fid(def) + '-l'" [class.ff-hidden]="def.hideLabel">{{ def.label }}</span>
                @if (def.description) {
                  <span class="ff-desc">{{ def.description }}</span>
                }
              </span>
              <button
                type="button"
                role="switch"
                class="ff-switch ui-motion"
                [class.is-on]="on(def)"
                [attr.aria-checked]="on(def)"
                [attr.aria-labelledby]="fid(def) + '-l'"
                (click)="emit(def, !on(def))"
              >
                <span class="ff-knob"></span>
              </button>
            </div>
          }
          @case ('range') {
            <div class="ff-field">
              <div class="ff-range-head">
                <span class="ff-label" [id]="fid(def) + '-l'">{{ def.label }}</span>
                <output class="ff-out">{{ rangeText(def) }}</output>
              </div>
              <div class="ff-range" [class.is-dual]="def.dual">
                <span class="ff-track" aria-hidden="true"></span>
                <span class="ff-fill" aria-hidden="true" [style.left.%]="fillFrom(def)" [style.width.%]="fillWidth(def)"></span>
                @if (def.dual) {
                  <input
                    type="range"
                    class="ff-thumb"
                    [min]="min(def)"
                    [max]="max(def)"
                    [step]="def.step || 1"
                    [value]="pair(def)[0]"
                    [attr.aria-labelledby]="fid(def) + '-l'"
                    [attr.aria-valuetext]="pair(def)[0] + (def.unit ?? '')"
                    (input)="onRange(def, 'from', $event)"
                  />
                  <input
                    type="range"
                    class="ff-thumb"
                    [min]="min(def)"
                    [max]="max(def)"
                    [step]="def.step || 1"
                    [value]="pair(def)[1]"
                    [attr.aria-labelledby]="fid(def) + '-l'"
                    [attr.aria-valuetext]="pair(def)[1] + (def.unit ?? '')"
                    (input)="onRange(def, 'to', $event)"
                  />
                } @else {
                  <input
                    type="range"
                    class="ff-thumb"
                    [min]="min(def)"
                    [max]="max(def)"
                    [step]="def.step || 1"
                    [value]="num(def)"
                    [attr.aria-labelledby]="fid(def) + '-l'"
                    [attr.aria-valuetext]="num(def) + (def.unit ?? '')"
                    (input)="onRange(def, 'single', $event)"
                  />
                }
              </div>
            </div>
          }
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ff { display: grid; gap: var(--space-3); }
    .ff-field, .ff-group { display: grid; gap: var(--space-1); min-width: 0; margin: 0; padding: 0; border: 0; }
    .ff-label { color: var(--ink); font-size: var(--text-sm); font-weight: 600; }
    .ff-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .ff-select, .ff-input { width: 100%; min-width: 0; }
    .ff-search { position: relative; }
    .ff-search-ico { position: absolute; top: 50%; inset-inline-start: var(--space-2); width: 16px; height: 16px; color: var(--muted); transform: translateY(-50%); pointer-events: none; }
    .ff-search-input { padding-inline-start: var(--space-8, 32px); }
    .ff-tags { display: flex; flex-wrap: wrap; gap: var(--space-1-5); }
    .ff-tag {
      padding: var(--space-1) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .ff-tag:hover { background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ff-tag.is-on { border-color: transparent; background: var(--primary); color: var(--on-primary); }
    .ff-tag:focus-visible, .ff-switch:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ff-list { display: grid; gap: var(--space-1); }
    .ff-choice { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-0-5) 0; color: var(--ink); font-size: var(--text-sm); cursor: pointer; }
    .ff-choice input { flex: none; width: 16px; height: 16px; margin: 0; accent-color: var(--primary-bright); }
    .ff-choice input:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ff-choice-text { flex: 1 1 auto; min-width: 0; }
    .ff-count { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .ff-switch-row { grid-auto-flow: column; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); }
    .ff-switch-text { display: grid; gap: var(--space-0-5); }
    .ff-desc { color: var(--muted); font-size: var(--text-xs); }
    .ff-switch {
      position: relative;
      flex: none;
      width: 40px;
      height: 22px;
      padding: 0;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: var(--surface-track);
      cursor: pointer;
    }
    .ff-switch.is-on { border-color: transparent; background: var(--primary); }
    .ff-knob { position: absolute; top: 2px; inset-inline-start: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--ink); transition: transform var(--ui-dur) var(--ui-ease); }
    .ff-switch.is-on .ff-knob { background: var(--on-primary); transform: translateX(18px); }
    .ff-range-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); }
    .ff-out { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .ff-range { position: relative; height: 24px; }
    .ff-track, .ff-fill { position: absolute; top: 50%; height: 4px; border-radius: var(--radius-pill); transform: translateY(-50%); }
    .ff-track { inset-inline: 0; background: var(--surface-track); box-shadow: inset 0 0 0 1px var(--border-glass); }
    .ff-fill { background: var(--primary-bright); }
    .ff-thumb {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 24px;
      margin: 0;
      background: transparent;
      appearance: none;
      -webkit-appearance: none;
      pointer-events: none;
    }
    .ff-thumb::-webkit-slider-runnable-track { background: transparent; height: 24px; }
    .ff-thumb::-moz-range-track { background: transparent; height: 24px; }
    .ff-thumb::-webkit-slider-thumb {
      width: 18px;
      height: 18px;
      margin-top: 3px;
      border: 2px solid var(--primary-bright);
      border-radius: 50%;
      background: var(--surface-glass);
      box-shadow: var(--shadow-card);
      appearance: none;
      -webkit-appearance: none;
      pointer-events: auto;
      cursor: grab;
    }
    .ff-thumb::-moz-range-thumb {
      width: 14px;
      height: 14px;
      border: 2px solid var(--primary-bright);
      border-radius: 50%;
      background: var(--surface-glass);
      box-shadow: var(--shadow-card);
      pointer-events: auto;
      cursor: grab;
    }
    .ff-thumb:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ff-thumb:focus-visible::-moz-range-thumb { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
  `,
})
export class FilterFieldsComponent {
  readonly fields = input.required<readonly FilterFieldDef[]>();
  readonly values = input<FilterValues>({});

  readonly fieldChange = output<FilterFieldChange>();

  private readonly uid = `ff${nextUid++}`;

  protected readonly copy = computed(() => {
    localeSignal();
    return { pick: t('filterPick') };
  });

  protected fid(def: FilterFieldDef): string {
    return `${this.uid}-${def.id}`;
  }

  protected text(def: FilterFieldDef): string {
    const value = this.values()[def.id];
    return typeof value === 'string' ? value : '';
  }

  protected list(def: FilterFieldDef): readonly string[] {
    const value = this.values()[def.id];
    return Array.isArray(value) && def.kind !== 'range' ? (value as readonly string[]) : [];
  }

  protected on(def: FilterFieldDef): boolean {
    return this.values()[def.id] === true;
  }

  protected num(def: FilterFieldDef): number {
    const value = this.values()[def.id];
    return typeof value === 'number' ? value : rangeMin(def);
  }

  protected pair(def: FilterFieldDef): readonly [number, number] {
    const value = this.values()[def.id];
    return Array.isArray(value) && value.length === 2 && typeof value[0] === 'number'
      ? (value as unknown as readonly [number, number])
      : [rangeMin(def), rangeMax(def)];
  }

  protected min = rangeMin;
  protected max = rangeMax;

  protected fillFrom(def: FilterFieldDef): number {
    return def.dual ? percentOf(def, this.pair(def)[0]) : 0;
  }

  protected fillWidth(def: FilterFieldDef): number {
    return def.dual ? percentOf(def, this.pair(def)[1]) - percentOf(def, this.pair(def)[0]) : percentOf(def, this.num(def));
  }

  protected rangeText(def: FilterFieldDef): string {
    const unit = def.unit ?? '';
    if (def.dual) {
      const [from, to] = this.pair(def);
      return `${from} – ${to}${unit}`;
    }
    return `${this.num(def)}${unit}`;
  }

  protected emit(def: FilterFieldDef, value: FilterValue): void {
    this.fieldChange.emit({ id: def.id, value });
  }

  protected onSelect(def: FilterFieldDef, event: Event): void {
    this.emit(def, (event.target as HTMLSelectElement).value);
  }

  protected onText(def: FilterFieldDef, event: Event): void {
    this.emit(def, (event.target as HTMLInputElement).value);
  }

  protected pick(def: FilterFieldDef, id: string): void {
    this.emit(def, id);
  }

  protected toggle(def: FilterFieldDef, option: FilterOption): void {
    this.emit(def, toggleId(this.list(def), option.id));
  }

  protected onRange(def: FilterFieldDef, which: 'single' | 'from' | 'to', event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = Number(input.value);
    if (which === 'single') {
      this.emit(def, next);
      return;
    }
    const moved = moveRange(this.pair(def), which, next);
    // Keep the handle where the clamp put it, so it does not look stuck past the other one.
    input.value = String(which === 'from' ? moved[0] : moved[1]);
    this.emit(def, moved);
  }
}
