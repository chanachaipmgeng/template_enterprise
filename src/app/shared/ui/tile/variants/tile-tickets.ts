import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListCheckComponent } from '../../list/list-check';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ListMenuComponent, type ListMenuItem } from '../../list/list-menu';
import { toggleId } from '../../list/list-model';
import { TileComponent } from '../tile-card';
import { TileSearchComponent, TileSwitchComponent } from '../tile-controls';
import { TileGridComponent } from '../tile-grid';
import { TileMetaComponent, type TileFact } from '../tile-meta';
import {
  TILE_PRIORITIES,
  TILE_TICKET_STATUSES,
  filterTickets,
  uniqueValues,
  type TilePriority,
  type TileTicketStatus,
} from '../tile-model';
import { TileSelectComponent, type TileOption } from '../tile-select';
import { TileToolbarComponent } from '../tile-toolbar';

export interface TileTicket {
  id: string;
  /** Short id such as `#98724`. */
  code: string;
  title: string;
  category: string;
  requester: string;
  assignee: string;
  /** Age as text, for example `3 ชั่วโมงก่อน`. */
  age: string;
  comments: number;
  priority: TilePriority;
  /** Due date as `YYYY-MM-DD`. */
  due: string;
  status: TileTicketStatus;
}

const PRIORITY_KEY = { high: 'tilePriorityHigh', medium: 'tilePriorityMedium', low: 'tilePriorityLow' } as const;
const STATUS_KEY = { open: 'tileTicketOpen', 'in-progress': 'tileTicketProgress', closed: 'tileTicketClosed' } as const;
const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'success' } as const;
const STATUS_TONE = { open: 'info', 'in-progress': 'warning', closed: 'success' } as const;

/**
 * Ticket tiles: a checkbox for bulk actions, title, comment count and menu, then id, requester and age.
 * The footer edits category, assignee, priority, due date and status in place, and writes back to `items`.
 * Closed tickets stay hidden until "show closed" is on.
 */
@Component({
  selector: 'app-tile-tickets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TileToolbarComponent,
    TileSearchComponent,
    TileSwitchComponent,
    TileGridComponent,
    TileComponent,
    TileMetaComponent,
    TileSelectComponent,
    ListCheckComponent,
    ListMenuComponent,
    ListGlyphComponent,
  ],
  template: `
    <app-tile-toolbar [title]="title()">
      <button actions type="button" class="e-btn e-primary tt-create ui-motion ui-press" (click)="create.emit()">
        <app-list-glyph name="plus" /> {{ copy().create }}
      </button>
      <app-tile-search [value]="query()" (valueChange)="query.set($event)" />
      <app-tile-switch [checked]="showClosed()" [label]="copy().showClosed" (checkedChange)="showClosed.set($event)" />
    </app-tile-toolbar>

    <app-tile-grid [label]="title()" [empty]="!visible().length">
      @for (ticket of visible(); track ticket.id; let i = $index) {
        <app-tile animate.leave="ui-leave" [index]="i" [selected]="selectedIds().includes(ticket.id)">
          <app-list-check
            lead
            [label]="copy().select + ': ' + ticket.title"
            [checked]="selectedIds().includes(ticket.id)"
            (checkedChange)="pick(ticket.id)"
          />
          <span head>{{ ticket.title }}</span>
          <span trail class="tt-trail">
            <span class="tt-comments">
              <app-list-glyph name="chat" />
              <span class="ui-visually-hidden">{{ copy().comments }}:</span>
              {{ ticket.comments }}
            </span>
            <app-list-menu [items]="menu()" (picked)="onMenu(ticket, $event)" />
          </span>
          <app-tile-meta meta [labelled]="true" [facts]="facts(ticket)" />

          <app-tile-select foot icon="folder" [label]="copy().category" [value]="ticket.category" [options]="categoryOptions()" (valueChange)="patch(ticket.id, { category: $event })" />
          <app-tile-select foot icon="user" [label]="copy().assignee" [value]="ticket.assignee" [options]="assigneeOptions()" (valueChange)="patch(ticket.id, { assignee: $event })" />
          <app-tile-select foot icon="up" [label]="copy().priority" [value]="ticket.priority" [tone]="priorityTone[ticket.priority]" [options]="priorityOptions()" (valueChange)="patch(ticket.id, { priority: $any($event) })" />
          <label foot class="tt-date">
            <app-list-glyph name="calendar" />
            <span class="ui-visually-hidden">{{ copy().due }}</span>
            <input class="e-input tt-date-input" type="date" [value]="ticket.due" (change)="patch(ticket.id, { due: $any($event.target).value })" />
          </label>
          <app-tile-select foot class="tt-status" icon="task" [label]="copy().status" [value]="ticket.status" [tone]="statusTone[ticket.status]" [options]="statusOptions()" (valueChange)="patch(ticket.id, { status: $any($event) })" />
        </app-tile>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: grid; gap: var(--space-4); min-width: 0; }
    .tt-create { display: inline-flex; gap: var(--space-2); align-items: center; }
    .tt-trail { display: inline-flex; gap: var(--space-2); align-items: center; }
    .tt-comments { display: inline-flex; gap: var(--space-1); align-items: center; color: var(--muted); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
    .tt-date { display: inline-flex; gap: var(--space-1-5); align-items: center; color: var(--muted); }
    .tt-date-input { width: auto; font-size: var(--text-sm); }
    .tt-status { margin-inline-start: auto; }
  `,
})
export class TileTicketsComponent {
  readonly items = model.required<readonly TileTicket[]>();
  readonly selectedIds = model<readonly string[]>([]);
  /** Choices for the category select. */
  readonly categories = input<readonly string[]>([]);
  /** Choices for the assignee select. */
  readonly assignees = input<readonly string[]>([]);
  readonly title = input('ตั๋วทั้งหมด');
  /** The "create ticket" button was pressed. The page decides how to collect the new ticket. */
  readonly create = output<void>();
  /** The menu's delete entry was pressed. Ask with `ConfirmService`, then drop the ticket from `items`. */
  readonly removeRequested = output<TileTicket>();

  protected readonly query = signal('');
  protected readonly showClosed = signal(false);
  protected readonly priorityTone = PRIORITY_TONE;
  protected readonly statusTone = STATUS_TONE;

  protected readonly visible = computed(() =>
    filterTickets(this.items(), { query: this.query(), showClosed: this.showClosed() }),
  );

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      create: t('tileCreateTicket'),
      showClosed: t('tileShowClosed'),
      select: t('listSelectRow'),
      comments: t('tileComments'),
      category: t('tileCategory'),
      assignee: t('tileAssignee'),
      priority: t('tilePriority'),
      due: t('tileDueDate'),
      status: t('tileStatus'),
      requester: t('tileRequester'),
    };
  });

  protected readonly menu = computed<ListMenuItem[]>(() => {
    localeSignal();
    return [
      { id: 'close', label: t('tileCloseTicket'), icon: 'check' },
      { id: 'remove', label: t('listRemove'), icon: 'trash', danger: true },
    ];
  });

  protected readonly categoryOptions = computed(() => this.toOptions(this.categories(), (ticket) => ticket.category));
  protected readonly assigneeOptions = computed(() => this.toOptions(this.assignees(), (ticket) => ticket.assignee));
  protected readonly priorityOptions = computed<TileOption[]>(() => {
    localeSignal();
    return TILE_PRIORITIES.map((value) => ({ value, label: t(PRIORITY_KEY[value]) }));
  });
  protected readonly statusOptions = computed<TileOption[]>(() => {
    localeSignal();
    return TILE_TICKET_STATUSES.map((value) => ({ value, label: t(STATUS_KEY[value]) }));
  });

  protected facts(ticket: TileTicket): TileFact[] {
    return [
      { text: ticket.code },
      { icon: 'user', label: this.copy().requester, text: ticket.requester },
      { icon: 'clock', text: ticket.age },
    ];
  }

  protected pick(id: string): void {
    this.selectedIds.update((ids) => toggleId(ids, id));
  }

  protected patch(id: string, change: Partial<TileTicket>): void {
    this.items.update((list) => list.map((ticket) => (ticket.id === id ? { ...ticket, ...change } : ticket)));
  }

  protected onMenu(ticket: TileTicket, action: string): void {
    if (action === 'close') {
      this.patch(ticket.id, { status: 'closed' });
      return;
    }
    this.removeRequested.emit(ticket);
  }

  /** Keeps the current value in the select even when it is missing from the supplied choices. */
  private toOptions(values: readonly string[], pick: (ticket: TileTicket) => string): TileOption[] {
    return uniqueValues([...values, ...this.items().map(pick)], (value) => value).map((value) => ({ value, label: value }));
  }
}
