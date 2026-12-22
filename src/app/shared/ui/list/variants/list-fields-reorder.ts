import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListActionComponent } from '../list-action';
import { ListFrameComponent } from '../list-frame';
import { ListGlyphComponent } from '../list-glyph';
import { moveItem } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListField {
  id: string;
  label: string;
  /** Kind of value, for example `ข้อความ`. */
  kind?: string;
}

/**
 * Reorderable field list with an "add field" button. Three ways to move a row:
 * - mouse: drag the row onto another one (native drag and drop);
 * - keyboard: focus the handle, press Space to pick the row up, Arrow Up or Down to move it, Space to drop
 *   and Escape to drop it too. Each step is announced to screen readers;
 * - touch: up and down buttons appear on coarse pointers, where dragging is awkward.
 * The new order is written back to `items`.
 */
@Component({
  selector: 'app-list-fields-reorder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListActionComponent, ListGlyphComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (field of items(); track field.id; let i = $index; let last = $last) {
        <app-list-row
          class="lfr-row"
          [attr.data-field-id]="field.id"
          [attr.draggable]="true"
          [index]="i"
          [compact]="true"
          [title]="field.label"
          [subtitle]="field.kind ?? ''"
          [grabbed]="grabbedId() === field.id || dragId() === field.id"
          [dropTarget]="overId() === field.id && dragId() !== field.id"
          (dragstart)="onDragStart($event, field.id)"
          (dragover)="onDragOver($event, field.id)"
          (drop)="onDrop($event, field.id)"
          (dragend)="clearDrag()"
        >
          <app-list-action
            lead
            class="lfr-handle"
            icon="drag"
            [label]="copy().handle + ': ' + field.label"
            [pressed]="grabbedId() === field.id"
            [fillWhenPressed]="false"
            (click)="toggleGrab(field.id)"
            (keydown)="onKey($event, field.id)"
            (focusout)="onBlur(field.id)"
          />
          <span trail class="lfr-move">
            <app-list-action icon="up" [label]="copy().up + ': ' + field.label" [disabled]="i === 0" (click)="moveBy(field.id, -1)" />
            <app-list-action icon="down" [label]="copy().down + ': ' + field.label" [disabled]="last" (click)="moveBy(field.id, 1)" />
          </span>
        </app-list-row>
      }
      <button footer type="button" class="e-btn e-flat e-primary lfr-add ui-motion ui-press" (click)="add.emit()">
        <app-list-glyph name="plus" /> {{ copy().add }}
      </button>
    </app-list>
    <p class="ui-visually-hidden" aria-live="assertive">{{ announcement() }}</p>
  `,
  styles: `
    .lfr-row { cursor: grab; }
    .lfr-move { display: none; }
    .lfr-add { display: inline-flex; gap: var(--space-2); align-items: center; }
    @media (pointer: coarse) {
      .lfr-move { display: inline-flex; }
    }
  `,
})
export class ListFieldsReorderComponent {
  readonly items = model.required<readonly ListField[]>();
  readonly label = input('ช่องข้อมูล');
  /** The "add field" button was pressed. The page decides what to add. */
  readonly add = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly grabbedId = signal<string | null>(null);
  protected readonly dragId = signal<string | null>(null);
  protected readonly overId = signal<string | null>(null);
  protected readonly announcement = signal('');
  /** True while a keyboard move re-renders the row, so the blur it causes does not drop the row. */
  private refocusing = false;

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      handle: t('listDragHandle'),
      up: t('listMoveUp'),
      down: t('listMoveDown'),
      add: t('listAddField'),
      grabbed: t('listGrabbed'),
      dropped: t('listDropped'),
      position: t('listPosition'),
      of: t('listOf'),
    };
  });

  protected toggleGrab(id: string): void {
    if (this.grabbedId() === id) this.drop(id);
    else {
      this.grabbedId.set(id);
      this.say(id, this.copy().grabbed);
    }
  }

  protected onKey(event: KeyboardEvent, id: string): void {
    if (this.grabbedId() !== id) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveBy(id, event.key === 'ArrowUp' ? -1 : 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.drop(id);
    }
  }

  protected onBlur(id: string): void {
    if (!this.refocusing && this.grabbedId() === id) this.drop(id);
  }

  protected moveBy(id: string, delta: number): void {
    const list = this.items();
    const from = list.findIndex((field) => field.id === id);
    const to = Math.max(0, Math.min(list.length - 1, from + delta));
    if (from < 0 || to === from) return;
    const keyboard = this.grabbedId() === id;
    this.refocusing = keyboard;
    this.items.set(moveItem(list, from, to));
    this.say(id, '', to);
    afterNextRender(
      () => {
        if (keyboard) this.focusHandle(id);
        this.refocusing = false;
      },
      { injector: this.injector },
    );
  }

  protected onDragStart(event: DragEvent, id: string): void {
    this.dragId.set(id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    }
  }

  protected onDragOver(event: DragEvent, id: string): void {
    if (!this.dragId()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    if (this.overId() !== id) this.overId.set(id);
  }

  protected onDrop(event: DragEvent, id: string): void {
    event.preventDefault();
    const from = this.items().findIndex((field) => field.id === this.dragId());
    const to = this.items().findIndex((field) => field.id === id);
    this.clearDrag();
    if (from < 0 || to < 0 || from === to) return;
    this.items.set(moveItem(this.items(), from, to));
    this.say(this.items()[to]?.id ?? id, '', to);
  }

  protected clearDrag(): void {
    this.dragId.set(null);
    this.overId.set(null);
  }

  private drop(id: string): void {
    this.grabbedId.set(null);
    this.say(id, this.copy().dropped);
  }

  /** Announces "<prefix> <label>, position N of M". */
  private say(id: string, prefix: string, at?: number): void {
    const list = this.items();
    const index = at ?? list.findIndex((field) => field.id === id);
    const field = list[index];
    if (!field) return;
    const c = this.copy();
    this.announcement.set(`${prefix} ${field.label}, ${c.position} ${index + 1} ${c.of} ${list.length}`.trim());
  }

  private focusHandle(id: string): void {
    const row = this.host.nativeElement.querySelector(`[data-field-id="${CSS.escape(id)}"]`);
    row?.querySelector<HTMLButtonElement>('.lfr-handle button')?.focus();
  }
}
