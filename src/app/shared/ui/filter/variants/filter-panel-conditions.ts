import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterFrameComponent } from '../filter-frame';
import {
  addCondition,
  newCondition,
  removeCondition,
  updateCondition,
  validConditions,
  type FilterCondition,
  type FilterOption,
} from '../filter-model';

export interface FilterConditionField {
  id: string;
  label: string;
  /** Give options for a dropdown value. Without them the value is a text box. */
  options?: readonly FilterOption[];
}

export interface FilterConditionRules {
  all: FilterCondition[];
  any: FilterCondition[];
}

const DEFAULT_OPERATORS: readonly FilterOption[] = [
  { id: 'is', label: 'คือ' },
  { id: 'isNot', label: 'ไม่ใช่' },
  { id: 'contains', label: 'มีคำว่า' },
];

type Group = 'all' | 'any';

let nextUid = 0;

/**
 * Advanced filter dialog. Two groups of rows (field, condition, value): rows in "all" must all match, rows in "any" need only one.
 * Rows can be added and removed; "save" is on once at least one row is complete. A link switches back to the basic filter.
 */
@Component({
  selector: 'app-filter-panel-conditions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent],
  template: `
    <app-filter-frame variant="dialog" [title]="title() || copy().title" (closed)="closed.emit()">
      <button frameTools type="button" class="e-btn e-small e-flat ui-press" (click)="switchBasic.emit()">{{ switchLabel() }}</button>

      @for (group of groups; track group.id) {
        @if (group.id === 'any') {
          <p class="fpd-and" aria-hidden="true"><span>{{ copy().and }}</span></p>
        }
        <section class="fpd-group" [attr.aria-labelledby]="'fpd-' + uid + group.id">
          <p class="fpd-rule" [id]="'fpd-' + uid + group.id">
            {{ ruleLead() }} <strong>{{ group.id === 'all' ? allLabel() : anyLabel() }}</strong> {{ ruleTail() }}
          </p>
          @for (row of rows(group.id); track row.id) {
            <div class="fpd-row" role="group" [attr.aria-label]="copy().field + ' ' + ($index + 1)">
              <select class="e-input" [attr.aria-label]="copy().field" (change)="patch(group.id, row.id, { field: pickValue($event), value: '' })">
                <option value="" [selected]="!row.field">{{ copy().pick }}</option>
                @for (f of fields(); track f.id) {
                  <option [value]="f.id" [selected]="f.id === row.field">{{ f.label }}</option>
                }
              </select>
              <select class="e-input" [attr.aria-label]="copy().operator" (change)="patch(group.id, row.id, { op: pickValue($event) })">
                <option value="" [selected]="!row.op">{{ copy().pick }}</option>
                @for (o of operators(); track o.id) {
                  <option [value]="o.id" [selected]="o.id === row.op">{{ o.label }}</option>
                }
              </select>
              @if (optionsOf(row.field); as opts) {
                <select class="e-input" [attr.aria-label]="copy().value" (change)="patch(group.id, row.id, { value: pickValue($event) })">
                  <option value="" [selected]="!row.value">{{ copy().pick }}</option>
                  @for (o of opts; track o.id) {
                    <option [value]="o.id" [selected]="o.id === row.value">{{ o.label }}</option>
                  }
                </select>
              } @else {
                <input
                  type="text"
                  class="e-input"
                  [attr.aria-label]="copy().value"
                  [value]="row.value"
                  (input)="patch(group.id, row.id, { value: pickValue($event) })"
                />
              }
              <button
                type="button"
                class="fpd-del ui-motion ui-press"
                [attr.aria-label]="copy().remove"
                [attr.title]="copy().remove"
                (click)="remove(group.id, row.id)"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
              </button>
            </div>
          }
          <button type="button" class="e-btn e-small e-flat ui-press fpd-add" (click)="add(group.id)">+ {{ copy().add }}</button>
        </section>
      }

      <ng-container frameFoot>
        <button type="button" class="e-btn e-outline ui-press" [disabled]="!hasValid()" (click)="saved.emit(rules())">{{ copy().save }}</button>
        <button type="button" class="e-btn e-primary ui-press" (click)="applied.emit(rules())">{{ copy().apply }}</button>
      </ng-container>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fpd-group { display: grid; gap: var(--space-2); }
    .fpd-rule { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .fpd-rule strong { color: var(--ink); }
    .fpd-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: var(--space-2); align-items: center; }
    .fpd-row .e-input { width: 100%; min-width: 0; }
    .fpd-del {
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .fpd-del svg { width: 14px; height: 14px; }
    .fpd-del:hover { background: color-mix(in srgb, var(--bad) 14%, transparent); color: var(--bad); }
    .fpd-del:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .fpd-add { justify-self: start; }
    .fpd-and { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-3) 0; color: var(--muted); font-size: var(--text-xs); font-weight: 700; }
    .fpd-and::before, .fpd-and::after { content: ''; flex: 1 1 auto; height: 1px; background: var(--border-glass); }
    @media (max-width: 520px) {
      .fpd-row { grid-template-columns: minmax(0, 1fr) auto; }
      .fpd-row > :nth-child(-n + 3) { grid-column: 1; }
      .fpd-row .fpd-del { grid-column: 2; grid-row: 1 / span 3; align-self: start; }
    }
  `,
})
export class FilterPanelConditionsComponent {
  readonly fields = input.required<readonly FilterConditionField[]>();
  readonly operators = input<readonly FilterOption[]>(DEFAULT_OPERATORS);
  /** Starting rows of each group. */
  readonly allRules = input<readonly FilterCondition[]>([]);
  readonly anyRules = input<readonly FilterCondition[]>([]);
  readonly title = input('');
  readonly ruleLead = input('ใช้กฎนี้กับรายการที่ตรงกับ');
  readonly ruleTail = input('ของเงื่อนไขเหล่านี้');
  readonly allLabel = input('ทุกข้อ');
  readonly anyLabel = input('ข้อใดข้อหนึ่ง');
  readonly switchLabel = input('กลับไปตัวกรองพื้นฐาน');

  readonly applied = output<FilterConditionRules>();
  readonly saved = output<FilterConditionRules>();
  readonly switchBasic = output<void>();
  readonly closed = output<void>();

  protected readonly uid = `c${nextUid++}-`;
  protected readonly groups: readonly { id: Group }[] = [{ id: 'all' }, { id: 'any' }];

  private readonly all = linkedSignal<FilterCondition[]>(() => [...this.allRules()]);
  private readonly any = linkedSignal<FilterCondition[]>(() => [...this.anyRules()]);

  protected readonly rules = computed<FilterConditionRules>(() => ({ all: this.all(), any: this.any() }));
  protected readonly hasValid = computed(() => validConditions(this.all()).length + validConditions(this.any()).length > 0);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('filterTitle'),
      apply: t('filterApply'),
      save: t('filterSave'),
      add: t('filterAdd'),
      remove: t('filterRemove'),
      and: t('filterAnd'),
      pick: t('filterPick'),
      field: t('filterField'),
      operator: t('filterOperator'),
      value: t('filterValue'),
    };
  });

  protected rows(group: Group): FilterCondition[] {
    return group === 'all' ? this.all() : this.any();
  }

  protected optionsOf(fieldId: string): readonly FilterOption[] | null {
    return this.fields().find((f) => f.id === fieldId)?.options ?? null;
  }

  protected pickValue(event: Event): string {
    return (event.target as HTMLSelectElement | HTMLInputElement).value;
  }

  private target(group: Group) {
    return group === 'all' ? this.all : this.any;
  }

  protected add(group: Group): void {
    const first = this.fields()[0]?.id ?? '';
    this.target(group).update((list) => addCondition(list, newCondition(first, this.operators()[0]?.id ?? '')));
  }

  protected remove(group: Group, id: string): void {
    this.target(group).update((list) => removeCondition(list, id));
  }

  protected patch(group: Group, id: string, change: Partial<Omit<FilterCondition, 'id'>>): void {
    this.target(group).update((list) => updateCondition(list, id, change));
  }
}
