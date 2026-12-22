import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListCheckComponent } from '../../list/list-check';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { ModalActionsComponent } from '../modal-actions';
import {
  filterMembers,
  selectionState,
  setMemberRole,
  toggleAllIds,
  type MemberRole,
  type MemberStatus,
  type ModalMember,
} from '../modal-model';
import { MODAL_MEMBERS, MODAL_ROLES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface ManageAccessValue {
  /** Members who keep access, with the role picked in the list. */
  members: readonly ModalMember[];
}

const STATUS_LABEL: Record<MemberStatus, string> = { active: 'ใช้งานอยู่', invited: 'รอตอบรับ', paused: 'ระงับ' };
const STATUS_TONE: Record<MemberStatus, string> = { active: 'var(--good)', invited: 'var(--amber)', paused: 'var(--muted)' };

/**
 * Manage who has access: search, select all (with the dash state), and a role per person. The status badge has a
 * word as well as a colour. Changes are only reported on save, with the audit note in the footer.
 */
@Component({
  selector: 'app-modal-manage-access',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ListCheckComponent, PersonAvatarComponent],
  template: `
    <app-modal #m [(open)]="open" title="จัดการสิทธิ์เข้าถึง" subtitle="เลือกคนที่เข้าถึงโครงการนี้ได้และกำหนดบทบาท" size="md">
      @if (m.mounted()) {
        <div class="mac ui-modal-stack">
          <input
            type="search"
            class="e-input mac-search"
            [value]="query()"
            [placeholder]="copy().search"
            [attr.aria-label]="copy().search"
            (input)="query.set($any($event.target).value)"
          />
          <div class="mac-bar">
            <label class="mac-all">
              <input
                type="checkbox"
                class="mac-all__box ui-motion"
                [checked]="state() === 'all'"
                [indeterminate]="state() === 'some'"
                (change)="toggleAll()"
              />
              {{ copy().selectAll }}
            </label>
            <span class="mac-count" aria-live="polite">เลือก {{ selected().length }} จาก {{ members().length }} คน</span>
          </div>
          <ul class="mac-list" aria-label="รายชื่อสมาชิก">
            @for (member of visible(); track member.id; let i = $index) {
              <li class="mac-row ui-rise" [class.is-picked]="selected().includes(member.id)" [style.--i]="i">
                <app-list-check [label]="member.name" [checked]="selected().includes(member.id)" (checkedChange)="pick(member.id, $event)" />
                <app-person-avatar [personId]="member.id" [name]="member.name" size="sm" />
                <span class="mac-who">
                  <span class="mac-name">{{ member.name }}</span>
                  <span class="mac-mail">{{ member.email }}</span>
                </span>
                <span class="ui-tag mac-status" [style.--tag-tone]="tone(member.status)">{{ statusLabel(member.status) }}</span>
                <select class="e-input mac-role" [attr.aria-label]="'บทบาทของ ' + member.name" [disabled]="!selected().includes(member.id)" (change)="setRole(member.id, $any($event.target).value)">
                  @for (role of roles; track role.id) {
                    <option [value]="role.id" [selected]="role.id === member.role">{{ role.text }}</option>
                  }
                </select>
              </li>
            } @empty {
              <li class="mac-empty ui-fade">{{ copy().none }}</li>
            }
          </ul>
        </div>
      }
      @if (m.mounted()) {
        <app-modal-actions footer submitLabel="บันทึกสิทธิ์" (cancelled)="m.close()" (submitted)="submit(m)">
          การเปลี่ยนแปลงจะถูกบันทึกไว้ในบันทึกการตรวจสอบ
        </app-modal-actions>
      }
    </app-modal>
  `,
  styles: `
    .mac { gap: var(--space-2-5); }
    .mac-search { width: 100%; }
    .mac-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); font-size: var(--text-sm); }
    .mac-all { display: inline-flex; align-items: center; gap: var(--space-2); font-weight: 600; cursor: pointer; }
    .mac-all__box { width: 18px; height: 18px; margin: 0; accent-color: var(--primary); }
    .mac-count { color: var(--muted); }
    .mac-list { display: grid; gap: var(--space-1-5); margin: 0; padding: 0; list-style: none; }
    .mac-row {
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      padding: var(--space-2) var(--space-2-5);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
    }
    .mac-row.is-picked { border-color: var(--border-glass); background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .mac-who { display: grid; flex: 1; min-width: 0; }
    .mac-name { overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
    .mac-mail { overflow: hidden; color: var(--muted); font-size: var(--text-xs); text-overflow: ellipsis; white-space: nowrap; }
    .mac-role { width: auto; min-width: 104px; }
    .mac-empty { padding: var(--space-4); color: var(--muted); text-align: center; }
    @media (max-width: 640px) {
      .mac-row { flex-wrap: wrap; }
      .mac-status { display: none; }
      .mac-role { margin-inline-start: auto; }
    }
  `,
})
export class ModalManageAccessComponent {
  readonly open = model(false);
  readonly saved = output<ManageAccessValue>();

  protected readonly roles = MODAL_ROLES;
  protected readonly members = signal<readonly ModalMember[]>(MODAL_MEMBERS);
  protected readonly selected = signal<readonly string[]>([]);
  protected readonly query = signal('');

  protected readonly copy = computed(() => (localeSignal(), {
    search: t('modalSearch'),
    selectAll: t('modalSelectAll'),
    none: t('modalNoResults'),
  }));
  protected readonly visible = computed(() => filterMembers(this.members(), this.query()));
  protected readonly state = computed(() => selectionState(this.visible().length, this.visible().filter((member) => this.selected().includes(member.id)).length));

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.members.set(MODAL_MEMBERS);
          this.selected.set(MODAL_MEMBERS.filter((member) => member.status === 'active').map((member) => member.id));
          this.query.set('');
        });
      }
    });
  }

  protected statusLabel(status: MemberStatus): string {
    return STATUS_LABEL[status];
  }

  protected tone(status: MemberStatus): string {
    return STATUS_TONE[status];
  }

  protected pick(id: string, on: boolean): void {
    this.selected.update((current) => (on ? [...current.filter((item) => item !== id), id] : current.filter((item) => item !== id)));
  }

  /** Select-all works on the rows the search shows, and leaves the hidden ones as they were. */
  protected toggleAll(): void {
    const ids = this.visible().map((member) => member.id);
    const hidden = this.selected().filter((id) => !ids.includes(id));
    const picked = toggleAllIds(ids, this.selected().filter((id) => ids.includes(id)));
    this.selected.set([...hidden, ...picked]);
  }

  protected setRole(id: string, role: string): void {
    this.members.update((current) => setMemberRole(current, id, role as MemberRole));
  }

  protected submit(frame: ModalComponent): void {
    const chosen = new Set(this.selected());
    this.saved.emit({ members: this.members().filter((member) => chosen.has(member.id)) });
    frame.close();
  }
}
