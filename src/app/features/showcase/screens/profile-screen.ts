import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { type SelectEventArgs } from '@syncfusion/ej2-lists';
import { SfAvatarBadge, SfAvatarComponent } from '../../../shared/sf/sf-avatar/sf-avatar';
import { SfBadgeComponent, SfBadgeTone } from '../../../shared/sf/sf-badge/sf-badge';
import { SfCardComponent } from '../../../shared/sf/sf-card/sf-card';
import { SfListItem, SfListViewComponent } from '../../../shared/sf/sf-listview/sf-listview';
import { SfTimelineComponent, SfTimelineItem } from '../../../shared/sf/sf-timeline/sf-timeline';
import { BadgeTone } from '../../../shared/ui/badge';
import { ProfileCardComponent } from '../../../shared/ui/profile-card/profile-card';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { PORTRAIT, ShowcasePerson, SHOWCASE_PEOPLE } from '../fixtures';

interface DirectoryEntry extends ShowcasePerson {
  initials: string;
  avatarTone: NonNullable<SfAvatarBadge['tone']>;
  status: string;
  statusTone: SfBadgeTone;
  openTasks: string;
  photo: string;
}

const ACTIVITY: Record<string, SfTimelineItem[]> = {
  'p-mala': [
    { content: 'เปิดคำขอ R-204', oppositeContent: '09:00', dotCss: 'e-icons e-file' },
    { content: 'ส่งร่างขอบเขต', oppositeContent: '10:15', dotCss: 'e-icons e-edit' },
    { content: 'รอรูปหน้าปก', oppositeContent: '11:40', dotCss: 'e-icons e-image' },
  ],
  'p-kan': [
    { content: 'รับเรื่องจากมาลา', oppositeContent: '09:12', dotCss: 'e-icons e-people' },
    { content: 'จองช่วงตรวจบ่าย', oppositeContent: '09:30', dotCss: 'e-icons e-clock' },
    { content: 'รอเอกสารครบก่อนนัด', oppositeContent: '11:05', dotCss: 'e-icons e-file' },
  ],
  'p-orn': [
    { content: 'รับแฟ้มขอบเขต', oppositeContent: '09:28', dotCss: 'e-icons e-file' },
    { content: 'เริ่มตรวจถ้อยคำ', oppositeContent: '10:40', dotCss: 'e-icons e-edit' },
    { content: 'ยังไม่ปิดงาน', oppositeContent: '13:00', dotCss: 'e-icons e-clock', disabled: true },
  ],
};

@Component({
  selector: 'app-showcase-profile-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    ProfileCardComponent,
    SfListViewComponent,
    SfAvatarComponent,
    SfCardComponent,
    SfBadgeComponent,
    SfTimelineComponent,
  ],
  template: `
    <div class="directory">
      <app-section-card title="ทำเนียบทีม" subtitle="คนที่ดูแลคำขอ R-204" badge="3 คน" badgeTone="info">
        <div class="avatar-row">
          @for (person of people; track person.id) {
            <button
              type="button"
              class="person-pick"
              [class.is-on]="selectedId() === person.id"
              (click)="selectedId.set(person.id)"
            >
              <app-sf-avatar
                [image]="person.photo"
                [initials]="person.initials"
                [alt]="person.name"
                shape="circle"
                size="large"
                [badge]="{ dot: true, tone: person.avatarTone }"
              />
              <span>{{ person.name }}</span>
            </button>
          }
        </div>
        <div class="people-stack">
          @for (person of people; track person.id) {
            <app-profile-card
              variant="list"
              [personId]="person.id"
              [name]="person.name"
              [avatarUrl]="person.avatarUrl"
              [title]="person.title"
              [subtitle]="person.subtitle"
              [team]="person.team"
              [index]="person.index"
              [indexLabel]="person.indexLabel"
              [selected]="selectedId() === person.id"
              [interactive]="true"
              (activate)="selectedId.set(person.id)"
            />
          }
        </div>
        <div class="ui-grid-3 people-grid">
          @for (person of people; track person.id) {
            <app-profile-card
              variant="card"
              [personId]="person.id"
              [name]="person.name"
              [avatarUrl]="person.avatarUrl"
              [title]="person.title"
              [subtitle]="person.subtitle"
              [team]="person.team"
              [badges]="person.badges"
              [stats]="person.stats"
              [cta]="selectedId() === person.id ? 'กำลังดู' : 'เลือก'"
              [selected]="selectedId() === person.id"
              [interactive]="true"
              (activate)="selectedId.set(person.id)"
            />
          }
        </div>
        <app-profile-card
          variant="panel"
          [personId]="selected().id"
          [name]="selected().name"
          [avatarUrl]="selected().avatarUrl"
          [title]="selected().title"
          [subtitle]="selected().subtitle"
          [team]="selected().team"
          [badges]="selected().badges"
          [stats]="selected().stats"
          [index]="selected().index"
          [indexLabel]="selected().indexLabel"
          meterLabel="ระดับ"
        />
      </app-section-card>

      <app-section-card title="รายชื่อตามทีม" subtitle="เลือกคนจากรายการเพื่อเปิดบัตร" [refreshKey]="selectedId()">
        <div class="profile-split">
          <app-sf-listview
            [items]="roster"
            headerTitle="ทีมในคำขอ"
            height="320px"
            [group]="true"
            [showIcon]="true"
            (select)="onRoster($event)"
          />
          <app-sf-card
            [title]="selected().name"
            [subtitle]="selected().subtitle + ' · ' + selected().team"
            [image]="selected().photo"
            [imageAlt]="selected().name"
          >
            <div class="badge-row">
              <app-sf-avatar
                [image]="selected().photo"
                [initials]="selected().initials"
                [alt]="selected().name"
                shape="circle"
                size="large"
                [badge]="{ text: selected().openTasks, tone: 'primary' }"
              />
              <app-sf-badge [text]="selected().status" [tone]="selected().statusTone" />
              <app-sf-badge [text]="selected().openTasks" tone="primary" [overlay]="true">
                <span class="work-box">งานเปิด</span>
              </app-sf-badge>
            </div>
            <p>ดัชนี {{ selected().indexLabel }} · {{ selected().team }}</p>
          </app-sf-card>
        </div>
      </app-section-card>

      <app-section-card [title]="'เส้นทางของ ' + selected().name" [subtitle]="selected().subtitle + ' · ' + selected().team">
        <app-sf-timeline [items]="events()" />
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .directory { display: grid; gap: var(--space-3-5); }
    .avatar-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .person-pick {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1-5);
      min-width: 96px;
      padding: var(--space-2);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .person-pick span { font-size: var(--text-sm); text-align: center; }
    .person-pick.is-on {
      border-color: var(--border-glass, #d7dbe7);
      background: var(--paper, transparent);
    }
    .people-stack { display: grid; gap: var(--space-2); margin-top: var(--space-3); }
    .people-grid { margin: var(--space-3) 0; }
    .profile-split {
      display: grid;
      grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
      gap: var(--space-3);
      align-items: start;
    }
    .badge-row { display: flex; flex-wrap: wrap; gap: var(--space-2-5); align-items: center; }
    .work-box {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 0 var(--space-3);
      border: 1px solid var(--border-glass, #d7dbe7);
      border-radius: var(--radius-xs);
    }
    p { margin: var(--space-2) 0 0; }
    @media (max-width: 800px) {
      .profile-split { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseProfileScreen {
  protected readonly people: readonly DirectoryEntry[] = SHOWCASE_PEOPLE.map(toEntry);
  protected readonly roster: SfListItem[] = this.people.map((person) => ({
    id: person.id,
    text: person.name,
    group: person.team,
    icon: 'e-icons e-user',
    tooltip: `${person.subtitle} · ${person.team}`,
  }));
  protected readonly selectedId = signal(this.people[0].id);
  protected readonly selected = computed(
    () => this.people.find((person) => person.id === this.selectedId()) ?? this.people[0],
  );
  protected readonly events = computed(() => ACTIVITY[this.selectedId()] ?? ACTIVITY['p-mala'] ?? []);

  protected onRoster(args: SelectEventArgs): void {
    const data = args.data;
    if (!data || Array.isArray(data)) return;
    const id = String(data['id'] ?? '');
    if (this.people.some((person) => person.id === id)) this.selectedId.set(id);
  }
}

function toEntry(person: ShowcasePerson): DirectoryEntry {
  const badge = person.badges[0];
  return {
    ...person,
    initials: initials(person.name),
    avatarTone: avatarTone(badge?.tone),
    status: badge?.label ?? 'ทีม',
    statusTone: badge?.tone ?? 'info',
    openTasks: person.stats[0]?.value ?? '0',
    photo: person.avatarUrl ? PORTRAIT : '',
  };
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return `${(parts[0] ?? '').charAt(0)}${(parts[1] ?? '').charAt(0)}`;
}

function avatarTone(tone: BadgeTone | undefined): NonNullable<SfAvatarBadge['tone']> {
  switch (tone) {
    case 'primary':
    case 'secondary':
    case 'success':
    case 'danger':
    case 'warning':
    case 'info':
      return tone;
    default:
      return 'info';
  }
}
