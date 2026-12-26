import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import {
  ChipListComponent,
  ChipListModule,
  type ChipDeletedEventArgs,
  type ChipListModel,
  type ChipModel,
  type SelectedItem,
  type SelectedItems,
  type Selection,
} from '@syncfusion/ej2-angular-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfChip {
  value: string;
  text: string;
  avatarText?: string;
  avatarIconCss?: string;
  leadingIconCss?: string;
  trailingIconCss?: string;
  cssClass?: string;
  enabled?: boolean;
}

export interface SfChipsOptions extends Partial<ChipListModel> {
  motion?: MotionInput;
}

/**
 * ChipList wrapper (choice, filter, input chips).
 * shared/ui/filter-chips stays a custom single-select track with counts and a sliding pill.
 * It is not a ChipList, so it does not delegate to this wrapper.
 */
@Component({
  selector: 'app-sf-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChipListModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="resolvedMotion()" variant="none">
      <ejs-chiplist
        [chips]="viewChips()"
        [selection]="resolvedSelection()"
        [enableDelete]="resolvedDelete()"
        [enabled]="options().enabled ?? true"
        [cssClass]="options().cssClass ?? cssClass()"
        [allowDragAndDrop]="options().allowDragAndDrop ?? false"
        (click)="onChipClick($event)"
        (deleted)="onDeleted($event)"
        (created)="onCreated()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
    :host ::ng-deep app-motion-wrapper,
    :host ::ng-deep .motion-wrap {
      display: block;
      height: auto;
    }
  `,
})
export class SfChipsComponent {
  readonly chips = input<readonly SfChip[]>([]);
  readonly value = model<readonly string[]>([]);
  readonly selection = input<Selection>('Single');
  readonly deletable = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfChipsOptions>({});
  readonly chipsChange = output<SfChip[]>();
  readonly deleted = output<SfChip>();

  private readonly list = viewChild(ChipListComponent);
  private readonly destroyRef = inject(DestroyRef);
  private alive = true;

  protected readonly sourceChips = computed<SfChip[]>(() => {
    const override = this.options().chips;
    if (override) return override.map((chip, index) => normalizeChip(chip, index));
    return this.chips().map((chip) => ({ ...chip }));
  });
  protected readonly viewChips = computed<ChipModel[]>(() => this.sourceChips().map((chip) => ({ ...chip })));
  protected readonly resolvedSelection = computed(() => this.options().selection ?? this.selection());
  protected readonly resolvedDelete = computed(() => this.options().enableDelete ?? this.deletable());
  protected readonly resolvedMotion = computed(() => this.options().motion ?? this.motion());
  private readonly desiredKeys = computed(() => {
    const override = this.options().selectedChips;
    if (override != null) return keysFromSelected(override, this.sourceChips());
    return [...this.value()];
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.alive = false;
    });
    effect(() => {
      this.list();
      this.viewChips();
      this.resolvedSelection();
      const desired = this.desiredKeys();
      this.scheduleSelection(desired);
    });
  }

  protected onCreated(): void {
    this.guardNullSelect();
    this.scheduleSelection();
  }

  protected scheduleSelection(desired: readonly string[] = this.desiredKeys()): void {
    const list = this.list();
    if (!list) return;
    this.guardNullSelect();
    const keys = [...desired];
    const apply = (attempt: number) => {
      if (!this.alive) return;
      const count = list.element?.querySelectorAll('.e-chip').length ?? 0;
      if (!count && attempt < 5) {
        requestAnimationFrame(() => apply(attempt + 1));
        return;
      }
      this.applySelection(list, keys);
    };
    if (typeof requestAnimationFrame === 'undefined') return;
    requestAnimationFrame(() => apply(0));
  }

  protected onChipClick(event: MouseEvent): void {
    // Delete already updates the chip list. Reading selection here would clear the value Syncfusion drops while removing a chip.
    if (event.target instanceof Element && event.target.closest('.e-chip-delete')) return;
    // In Angular the host click listener runs before ChipList applies the selection, so read it afterwards.
    setTimeout(() => {
      const list = this.list();
      if (!this.alive || !list || this.resolvedSelection() === 'None') return;
      const next = readKeys(list, this.sourceChips());
      if (sameKeys(next, this.value())) return;
      this.value.set(next);
    });
  }

  protected onDeleted(args: ChipDeletedEventArgs): void {
    const source = this.sourceChips();
    const next = source.filter((_, index) => index !== args.index);
    this.chipsChange.emit(next);
    const removed = source[args.index];
    if (removed) {
      this.deleted.emit(removed);
      if (this.value().includes(removed.value)) {
        this.value.set(this.value().filter((key) => key !== removed.value));
      }
    }
    // ChipList clears selectedChips while deleting, then refresh calls select(null) and throws.
    // Put the remaining value back before that refresh, and again after the list redraws.
    this.restoreSelectedChips(removed?.value);
    this.scheduleSelection();
  }

  /**
   * Syncfusion calls select(selectedChips) while rendering. After a delete, selectedChips is null
   * and select throws, which leaves the list without click handlers. Skip that null call.
   */
  private guardNullSelect(): void {
    const list = this.list() as (ChipListComponent & { __sfNullSelectGuarded?: boolean }) | undefined;
    if (!list || list.__sfNullSelectGuarded) return;
    const select = list.select.bind(list);
    list.select = ((fields: unknown, selectionType?: unknown) => {
      if (fields == null) return;
      select(fields as never, selectionType as never);
    }) as ChipListComponent['select'];
    list.__sfNullSelectGuarded = true;
  }

  private restoreSelectedChips(removedValue?: string): void {
    const list = this.list();
    if (!list || this.resolvedSelection() === 'None') return;
    list.selectedChips = this.desiredKeys().filter((key) => key !== removedValue);
  }

  private applySelection(list: ChipListComponent, desired: readonly string[]): void {
    if (this.resolvedSelection() === 'None') return;
    const nodes = list.element?.querySelectorAll('.e-chip');
    if (!nodes?.length) return;
    if (sameKeys(readKeys(list, this.sourceChips()), desired)) return;
    nodes.forEach((node) => {
      node.classList.remove('e-active');
      node.setAttribute('aria-selected', 'false');
    });
    const indexes = desired
      .map((key) => this.sourceChips().findIndex((chip) => chip.value === key))
      .filter((index) => index >= 0);
    if (!indexes.length) return;
    if (this.resolvedSelection() === 'Single') {
      const index = indexes[0];
      if (index != null) list.select(index);
      return;
    }
    list.select(indexes);
  }
}

function normalizeChip(chip: string | number | ChipModel, index: number): SfChip {
  if (typeof chip === 'string' || typeof chip === 'number') {
    return { value: String(chip), text: String(chip) };
  }
  const value = chip.value != null && String(chip.value) !== '' ? String(chip.value) : (chip.text || String(index));
  return {
    value,
    text: chip.text || value,
    avatarText: chip.avatarText,
    avatarIconCss: chip.avatarIconCss,
    leadingIconCss: chip.leadingIconCss,
    trailingIconCss: chip.trailingIconCss,
    cssClass: chip.cssClass,
    enabled: chip.enabled,
  };
}

function keysFromSelected(selected: ChipListModel['selectedChips'], chips: readonly SfChip[]): string[] {
  if (selected == null) return [];
  const raw = Array.isArray(selected) ? selected : [selected];
  return raw.map((item) => {
    if (typeof item === 'number' && chips[item]) return chips[item].value;
    return String(item);
  });
}

function readKeys(list: ChipListComponent, chips: readonly SfChip[]): string[] {
  return selectedIndexes(list.getSelectedChips())
    .map((index) => chips[index]?.value)
    .filter((value): value is string => Boolean(value));
}

function selectedIndexes(selected: SelectedItem | SelectedItems | undefined): number[] {
  if (!selected) return [];
  if ('Indexes' in selected && Array.isArray(selected.Indexes)) return selected.Indexes;
  if ('index' in selected && typeof selected.index === 'number') return [selected.index];
  return [];
}

function sameKeys(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  const a = [...left].sort();
  const b = [...right].sort();
  return a.every((key, index) => key === b[index]);
}
