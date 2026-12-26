import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import { localeSignal, t } from '../../../core/i18n';
import { ShellNotice } from '../../../core/shell-notice';
import { ThemeService } from '../../../core/theme.service';
import { chartPalette } from '../../../shared/sf/chart-template';
import { type SfChartSeriesConfig } from '../../../shared/sf/sf-chart/sf-chart';
import { SF_CHART_STACK_PROVIDERS } from '../../../shared/sf/sf-chart/sf-chart.providers';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import {
  FormFieldComponent,
  HeaderTabsNavComponent,
  ModalActionsComponent,
  ModalComponent,
  ModalFormComponent,
  formatRelativeTime,
  toneVar,
  type ChartLegendItem,
  type HeaderAction,
  type HeaderActionEvent,
  type HeaderTab,
  type ListMenuItem,
  type TileFact,
} from '../../../shared/ui';
import { sampleTeamWorkspace } from './team-workspace-data';
import { TeamWorkspaceGroupsComponent, type TeamGroupCard } from './team-workspace-groups';
import { TeamWorkspaceOverviewComponent, type TeamChangeRow } from './team-workspace-overview';
import { TeamWorkspacePeopleComponent, type TeamPersonRow } from './team-workspace-people';
import {
  HEAT_HOURS,
  TEAM_ASSIGNABLE_ROLES,
  TEAM_TABS,
  activeCount,
  canChangeRole,
  canRemove,
  filterPeople,
  heatPeak,
  inviteIssues,
  invitedCount,
  membersOf,
  nameMark,
  nextTone,
  onlineCount,
  openWorkTotal,
  orgIssues,
  parseStatusFilter,
  personById,
  reverseHeat,
  seatPercent,
  seatsFree,
  teamById,
  teamIssues,
  workShares,
  type InviteDraft,
  type InviteIssue,
  type OrgDraft,
  type OrgIssue,
  type TeamAssignableRole,
  type TeamDraft,
  type TeamGroup,
  type TeamIssue,
  type TeamPerson,
  type TeamRole,
  type TeamStatusFilter,
  type TeamTab,
} from './team-workspace-model';

const ROLE_KEY: Record<TeamRole, 'teamRoleOwner' | 'teamRoleAdmin' | 'teamRoleEditor' | 'teamRoleViewer'> = {
  owner: 'teamRoleOwner',
  admin: 'teamRoleAdmin',
  editor: 'teamRoleEditor',
  viewer: 'teamRoleViewer',
};

const DAY_KEYS = [
  'teamDayMon',
  'teamDayTue',
  'teamDayWed',
  'teamDayThu',
  'teamDayFri',
  'teamDaySat',
  'teamDaySun',
] as const;

let nextPerson = 1;
let nextTeam = 1;

@Component({
  selector: 'app-showcase-team-workspace-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SF_CHART_STACK_PROVIDERS],
  imports: [
    FormFieldComponent,
    HeaderTabsNavComponent,
    ModalActionsComponent,
    ModalComponent,
    ModalFormComponent,
    SfDropdownComponent,
    TeamWorkspaceOverviewComponent,
    TeamWorkspacePeopleComponent,
    TeamWorkspaceGroupsComponent,
  ],
  template: `
    <section class="tw">
      <app-header-tabs-nav
        [title]="copy().title"
        [tabs]="tabs()"
        [(tab)]="tab"
        [actions]="actions()"
        (action)="onHeader($event)"
      />
      <p class="ui-lead">{{ summary() }}</p>

      @for (pane of [tabId()]; track pane) {
        <div class="tw-pane ui-rise">
          @if (pane === 'overview') {
            <app-team-workspace-overview
              [copy]="overviewCopy()"
              [peopleValue]="peopleValue()"
              [onlineValue]="onlineValue()"
              [inviteValue]="inviteValue()"
              [org]="org()"
              [orgMark]="orgMark()"
              [seatLine]="seatLine()"
              [teamCount]="teams().length"
              [openWork]="openWork()"
              [seatFill]="seatFill()"
              [seatNote]="seatNote()"
              [workTotal]="workTotal()"
              [workSeries]="workSeries()"
              [workLegend]="workLegend()"
              [(hiddenTeams)]="hiddenTeams"
              [heatRows]="heatRows()"
              [hourLabels]="hourLabels()"
              [dayLabels]="dayLabels()"
              [heatPalette]="heatPalette()"
              [changes]="changeRows()"
              (editOrg)="openOrg()"
              (personPicked)="showPerson($event)"
            />
          }

          @if (pane === 'people') {
            <app-team-workspace-people
              [copy]="peopleCopy()"
              [rows]="personRows()"
              [query]="query()"
              [teamFilter]="teamFilter()"
              [statusFilter]="statusFilter()"
              [teamFilterData]="teamFilterData()"
              [statusFilterData]="statusFilterData()"
              [roleData]="roleData()"
              [removeItems]="removeItems()"
              [focusId]="focusId()"
              (queryChange)="query.set($event)"
              (teamFilterChange)="teamFilter.set($event)"
              (statusFilterChange)="setStatusFilter($event)"
              (roleChange)="setRole($event.person, $event.role)"
              (removed)="removePerson($event)"
            />
          }

          @if (pane === 'groups') {
            <app-team-workspace-groups
              [copy]="groupsCopy()"
              [cards]="groupCards()"
              (teamOpened)="openTeamPeople($event)"
              (createRequested)="openTeam()"
            />
          }
        </div>
      }
    </section>

    <app-modal #inviteModal [title]="copy().inviteTitle" [(open)]="inviteOpen" size="md">
      @if (inviteModal.mounted()) {
        <app-modal-form>
          <app-form-field controlId="team-invite-email" [label]="copy().email" [required]="true" [error]="inviteError('email')">
            <input id="team-invite-email" class="e-input" [value]="inviteEmail()" (input)="inviteEmail.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="team-invite-team" [label]="copy().inviteTeam" [required]="true" [error]="inviteError('team')">
            <app-sf-dropdown
              [data]="teamChoiceData()"
              [value]="inviteTeam()"
              (valueChange)="inviteTeam.set($event)"
            />
          </app-form-field>
          <app-form-field controlId="team-invite-role" [label]="copy().inviteRole" [required]="true" [error]="inviteError('role')">
            <app-sf-dropdown [data]="roleData()" [value]="inviteRole()" (valueChange)="inviteRole.set($event)" />
          </app-form-field>
          @if (inviteTried() && inviteIssueList().includes('seats')) {
            <p class="tw-form-error" role="alert">{{ copy().seatsFull }}</p>
          }
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().cancel"
        [submitLabel]="copy().inviteSend"
        (cancelled)="inviteOpen.set(false)"
        (submitted)="sendInvite()"
      />
    </app-modal>

    <app-modal #teamModal [title]="copy().teamTitle" [(open)]="teamOpen" size="md">
      @if (teamModal.mounted()) {
        <app-modal-form>
          <app-form-field controlId="team-new-name" [label]="copy().teamName" [required]="true" [error]="teamError('name')">
            <input id="team-new-name" class="e-input" [value]="teamName()" (input)="teamName.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="team-new-summary" [label]="copy().teamSummary">
            <input id="team-new-summary" class="e-input" [value]="teamSummary()" (input)="teamSummary.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="team-new-lead" [label]="copy().teamLead" [required]="true" [error]="teamError('lead')">
            <app-sf-dropdown [data]="leadData()" [value]="teamLead()" (valueChange)="teamLead.set($event)" />
          </app-form-field>
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().cancel"
        [submitLabel]="copy().teamSave"
        (cancelled)="teamOpen.set(false)"
        (submitted)="saveTeam()"
      />
    </app-modal>

    <app-modal #orgModal [title]="copy().orgTitle" [(open)]="orgOpen" size="md">
      @if (orgModal.mounted()) {
        <app-modal-form>
          <app-form-field controlId="team-org-name" [label]="copy().orgName" [required]="true" [error]="orgError()">
            <input id="team-org-name" class="e-input" [value]="orgName()" (input)="orgName.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="team-org-summary" [label]="copy().orgSummary">
            <input id="team-org-summary" class="e-input" [value]="orgSummary()" (input)="orgSummary.set(read($event))" />
          </app-form-field>
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().cancel"
        [submitLabel]="copy().orgSave"
        (cancelled)="orgOpen.set(false)"
        (submitted)="saveOrg()"
      />
    </app-modal>
  `,
  styleUrl: './team-workspace-screen.css',
})
export class ShowcaseTeamWorkspaceScreen {
  private readonly notice = inject(ShellNotice);
  private readonly confirm = inject(ConfirmService);
  private readonly theme = inject(ThemeService);
  private readonly injector = inject(Injector);
  private readonly inviteModal = viewChild<ModalComponent>('inviteModal');
  private readonly teamModal = viewChild<ModalComponent>('teamModal');
  private readonly orgModal = viewChild<ModalComponent>('orgModal');

  private readonly sample = sampleTeamWorkspace();
  protected readonly org = signal(this.sample.org);
  protected readonly teams = signal(this.sample.teams);
  protected readonly people = signal(this.sample.people);
  protected readonly changes = signal(this.sample.changes);
  protected readonly heat = signal(this.sample.heat);
  protected readonly tab = signal<string>('overview');
  protected readonly query = signal('');
  protected readonly teamFilter = signal('all');
  protected readonly statusFilter = signal<TeamStatusFilter>('all');
  protected readonly focusId = signal<string | null>(null);
  protected readonly hiddenTeams = signal<readonly string[]>([]);

  protected readonly inviteOpen = signal(false);
  protected readonly inviteEmail = signal('');
  protected readonly inviteTeam = signal('ops');
  protected readonly inviteRole = signal('editor');
  protected readonly inviteTried = signal(false);

  protected readonly teamOpen = signal(false);
  protected readonly teamName = signal('');
  protected readonly teamSummary = signal('');
  protected readonly teamLead = signal('');
  protected readonly teamTried = signal(false);

  protected readonly orgOpen = signal(false);
  protected readonly orgName = signal('');
  protected readonly orgSummary = signal('');
  protected readonly orgTried = signal(false);

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('teamTitle'),
    invite: t('teamInvite'),
    tabOverview: t('teamTabOverview'),
    tabPeople: t('teamTabPeople'),
    tabGroups: t('teamTabGroups'),
    edit: t('teamOrgEdit'),
    plan: t('teamPlan'),
    seats: t('teamSeats'),
    teams: t('teamTeams'),
    openWork: t('teamOpenWork'),
    seatMeter: t('teamSeatMeter'),
    statPeople: t('teamStatPeople'),
    statOnline: t('teamStatOnline'),
    statInvites: t('teamStatInvites'),
    workTitle: t('teamWorkTitle'),
    workSub: t('teamWorkSub'),
    workAxis: t('teamWorkAxis'),
    heatTitle: t('teamHeatTitle'),
    heatSub: t('teamHeatSub'),
    changesTitle: t('teamChangesTitle'),
    changesSub: t('teamChangesSub'),
    changesEmpty: t('teamChangesEmpty'),
    search: t('teamSearch'),
    filterTeam: t('teamFilterTeam'),
    filterStatus: t('teamFilterStatus'),
    filterAll: t('teamFilterAll'),
    active: t('teamStatusActive'),
    invited: t('teamStatusInvited'),
    roleLocked: t('teamRoleLocked'),
    remove: t('teamRemove'),
    peopleEmpty: t('teamPeopleEmpty'),
    viewPeople: t('teamViewPeople'),
    newTeam: t('teamNewTeam'),
    newTeamHint: t('teamNewTeamHint'),
    inviteTitle: t('teamInviteTitle'),
    email: t('teamInviteEmail'),
    inviteTeam: t('teamInviteTeam'),
    inviteRole: t('teamInviteRole'),
    inviteSend: t('teamInviteSend'),
    seatsFull: t('teamSeatsFull'),
    teamTitle: t('teamTeamTitle'),
    teamName: t('teamTeamName'),
    teamSummary: t('teamTeamSummary'),
    teamLead: t('teamTeamLead'),
    teamSave: t('teamTeamSave'),
    orgTitle: t('teamOrgTitle'),
    orgName: t('teamOrgName'),
    orgSummary: t('teamOrgSummary'),
    orgSave: t('teamOrgSave'),
    cancel: t('teamCancel'),
  }));

  protected readonly overviewCopy = computed(() => {
    const copy = this.copy();
    return {
      statPeople: copy.statPeople,
      statOnline: copy.statOnline,
      statInvites: copy.statInvites,
      edit: copy.edit,
      plan: copy.plan,
      seats: copy.seats,
      teams: copy.teams,
      openWork: copy.openWork,
      seatMeter: copy.seatMeter,
      workTitle: copy.workTitle,
      workSub: copy.workSub,
      heatTitle: copy.heatTitle,
      heatSub: copy.heatSub,
      changesTitle: copy.changesTitle,
      changesSub: copy.changesSub,
      changesEmpty: copy.changesEmpty,
    };
  });

  protected readonly peopleCopy = computed(() => {
    const copy = this.copy();
    return {
      tabPeople: copy.tabPeople,
      peopleEmpty: copy.peopleEmpty,
      search: copy.search,
      filterTeam: copy.filterTeam,
      filterStatus: copy.filterStatus,
      invited: copy.invited,
      active: copy.active,
      roleLocked: copy.roleLocked,
      remove: copy.remove,
    };
  });

  protected readonly groupsCopy = computed(() => {
    const copy = this.copy();
    return {
      tabGroups: copy.tabGroups,
      viewPeople: copy.viewPeople,
      newTeam: copy.newTeam,
      newTeamHint: copy.newTeamHint,
    };
  });

  protected readonly tabId = computed<TeamTab>(() => {
    const value = this.tab();
    return TEAM_TABS.includes(value as TeamTab) ? (value as TeamTab) : 'overview';
  });

  protected readonly tabs = computed<HeaderTab[]>(() => (localeSignal(), [
    { id: 'overview', label: t('teamTabOverview') },
    { id: 'people', label: t('teamTabPeople'), count: this.people().length },
    { id: 'groups', label: t('teamTabGroups'), count: this.teams().length },
  ]));

  protected readonly actions = computed<HeaderAction[]>(() => (localeSignal(), [
    { id: 'invite', label: t('teamInvite'), icon: 'e-icons e-people', variant: 'primary' },
  ]));

  protected readonly visiblePeople = computed(() =>
    filterPeople(this.people(), this.query(), this.teamFilter(), this.statusFilter()),
  );

  protected readonly personRows = computed<TeamPersonRow[]>(() =>
    this.visiblePeople().map((person) => ({
      person,
      title: this.personTitle(person),
      line: this.personLine(person),
      seen: this.seen(person),
      canChangeRole: canChangeRole(person),
      canRemove: canRemove(person),
      roleLabel: this.roleLabel(person),
    })),
  );

  protected readonly changeRows = computed<TeamChangeRow[]>(() =>
    this.changes().map((item) => ({
      id: item.id,
      personId: item.personId,
      title: this.personName(item.personId),
      text: item.text,
      when: this.when(item.at),
    })),
  );

  protected readonly groupCards = computed<TeamGroupCard[]>(() =>
    this.teams().map((team) => ({
      team,
      mark: nameMark(team.name),
      tone: toneVar(team.tone),
      memberNames: this.memberNames(team.id),
      facts: this.teamFacts(team),
      leadLine: this.leadLine(team),
    })),
  );

  protected readonly workLegend = computed<ChartLegendItem[]>(() => {
    const colors = chartPalette(this.theme.isDark());
    const shares = workShares(this.teams());
    return this.teams().map((team, index) => {
      const share = shares.find((row) => row.id === team.id);
      return {
        id: team.id,
        label: team.name,
        color: colors[index % colors.length]!,
        value: `${team.load} · ${share?.share ?? 0}%`,
      };
    });
  });

  protected readonly workSeries = computed<SfChartSeriesConfig[]>(() => {
    const colors = chartPalette(this.theme.isDark());
    const row: Record<string, string | number> = { x: this.copy().workAxis };
    for (const team of this.teams()) row[team.id] = team.load;
    return this.teams()
      .map((team, index) => ({ team, index }))
      .filter(({ team }) => !this.hiddenTeams().includes(team.id))
      .map(({ team, index }) => ({
        type: 'StackingBar' as const,
        dataSource: [row],
        xName: 'x',
        yName: team.id,
        name: team.name,
        fill: colors[index % colors.length],
      }));
  });

  protected readonly heatPalette = computed(() => {
    const colors = chartPalette(this.theme.isDark());
    const peak = Math.max(1, heatPeak(this.heat()));
    return [
      { color: colors[1]!, value: 0 },
      { color: colors[0]!, value: peak },
    ];
  });

  protected summary(): string {
    localeSignal();
    return t('teamSummary')
      .replace('{people}', String(this.people().length))
      .replace('{online}', String(onlineCount(this.people(), Date.now())))
      .replace('{invites}', String(invitedCount(this.people())));
  }

  protected peopleValue(): string {
    return String(this.people().length);
  }

  protected onlineValue(): string {
    return String(onlineCount(this.people(), Date.now()));
  }

  protected inviteValue(): string {
    return String(invitedCount(this.people()));
  }

  protected orgMark(): string {
    return nameMark(this.org().name);
  }

  protected seatLine(): string {
    return `${this.people().length} / ${this.org().seatLimit}`;
  }

  protected seatFill(): number {
    return seatPercent(this.people(), this.org().seatLimit);
  }

  protected seatNote(): string {
    localeSignal();
    return t('teamSeatLine')
      .replace('{active}', String(activeCount(this.people())))
      .replace('{invited}', String(invitedCount(this.people())))
      .replace('{free}', String(seatsFree(this.people(), this.org().seatLimit)));
  }

  protected openWork(): number {
    return openWorkTotal(this.teams());
  }

  protected workTotal(): string {
    return String(this.teams().reduce((sum, team) => sum + team.load, 0));
  }

  protected hourLabels(): string[] {
    return [...HEAT_HOURS];
  }

  protected heatRows(): number[][] {
    return reverseHeat(this.heat());
  }

  protected dayLabels(): string[] {
    localeSignal();
    return DAY_KEYS.map((key) => t(key)).reverse();
  }

  protected teamFilterData(): { id: string; text: string }[] {
    localeSignal();
    return [{ id: 'all', text: t('teamFilterAll') }, ...this.teams().map((team) => ({ id: team.id, text: team.name }))];
  }

  protected statusFilterData(): { id: string; text: string }[] {
    localeSignal();
    return [
      { id: 'all', text: t('teamFilterAll') },
      { id: 'active', text: t('teamStatusActive') },
      { id: 'invited', text: t('teamStatusInvited') },
    ];
  }

  protected teamChoiceData(): { id: string; text: string }[] {
    return this.teams().map((team) => ({ id: team.id, text: team.name }));
  }

  protected roleData(): { id: string; text: string }[] {
    localeSignal();
    return TEAM_ASSIGNABLE_ROLES.map((role) => ({ id: role, text: t(ROLE_KEY[role]) }));
  }

  protected leadData(): { id: string; text: string }[] {
    return this.people()
      .filter((person) => person.status === 'active')
      .map((person) => ({ id: person.id, text: person.name }));
  }

  protected removeItems(): ListMenuItem[] {
    localeSignal();
    return [{ id: 'remove', label: t('teamRemove'), icon: 'trash', danger: true }];
  }

  protected personTitle(person: TeamPerson): string {
    localeSignal();
    return person.you ? `${person.name} · ${t('teamYou')}` : person.name;
  }

  protected personLine(person: TeamPerson): string {
    const team = teamById(this.teams(), person.teamId);
    return `${team?.name ?? person.teamId} · ${person.title}`;
  }

  protected seen(person: TeamPerson): string {
    localeSignal();
    if (!person.lastSeen) return t('teamNever');
    return formatRelativeTime(person.lastSeen, localeSignal());
  }

  protected when(at: string): string {
    return formatRelativeTime(at, localeSignal());
  }

  protected personName(id: string): string {
    return personById(this.people(), id)?.name ?? id;
  }

  protected roleLabel(person: TeamPerson): string {
    localeSignal();
    return `${person.name} · ${t(ROLE_KEY[person.role])}`;
  }

  protected memberNames(teamId: string): string[] {
    return membersOf(this.people(), teamId).map((person) => person.name);
  }

  protected teamFacts(team: TeamGroup): TileFact[] {
    localeSignal();
    return [
      { icon: 'team', text: t('teamPeopleCount').replace('{count}', String(membersOf(this.people(), team.id).length)) },
      { icon: 'task', text: t('teamOpenCount').replace('{count}', String(team.openWork)) },
      { icon: 'clock', text: t('teamLoadCount').replace('{count}', String(team.load)) },
    ];
  }

  protected leadLine(team: TeamGroup): string {
    localeSignal();
    const lead = personById(this.people(), team.leadId);
    if (!lead) return t('teamLeadNone');
    return t('teamLead').replace('{name}', lead.name);
  }

  protected read(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected setStatusFilter(value: string): void {
    const next = parseStatusFilter(value);
    if (next) this.statusFilter.set(next);
  }

  protected onHeader(event: HeaderActionEvent): void {
    if (event.id === 'invite') this.openInvite();
  }

  protected showPerson(personId: string): void {
    this.query.set('');
    this.teamFilter.set('all');
    this.statusFilter.set('all');
    this.focusId.set(personId);
    this.tab.set('people');
    afterNextRender(
      () => {
        const row = document.getElementById(`team-person-${personId}`);
        row?.scrollIntoView({ block: 'nearest' });
        row?.focus();
      },
      { injector: this.injector },
    );
  }

  protected openTeamPeople(teamId: string): void {
    this.query.set('');
    this.statusFilter.set('all');
    this.teamFilter.set(teamId);
    this.focusId.set(null);
    this.tab.set('people');
  }

  protected setRole(person: TeamPerson, role: string): void {
    if (!canChangeRole(person) || role === person.role) return;
    if (!TEAM_ASSIGNABLE_ROLES.includes(role as TeamAssignableRole)) return;
    this.people.update((rows) => rows.map((row) => (row.id === person.id ? { ...row, role: role as TeamAssignableRole } : row)));
    this.notice.success(t('teamRoleChanged').replace('{name}', person.name));
  }

  protected async removePerson(person: TeamPerson): Promise<void> {
    if (!canRemove(person)) return;
    const ok = await this.confirm.ask({
      title: t('teamRemoveTitle'),
      message: t('teamRemoveMessage').replace('{name}', person.name),
      confirmLabel: t('teamRemove'),
    });
    if (!ok) return;
    this.people.update((rows) => rows.filter((row) => row.id !== person.id));
    this.teams.update((teams) =>
      teams.map((team) => {
        if (team.leadId !== person.id) return team;
        const next = this.people().find((row) => row.teamId === team.id && row.status === 'active');
        return { ...team, leadId: next?.id ?? '' };
      }),
    );
    this.changes.update((rows) => rows.filter((row) => row.personId !== person.id));
    if (this.focusId() === person.id) this.focusId.set(null);
    this.notice.success(t('teamRemoved').replace('{name}', person.name));
  }

  protected openInvite(): void {
    this.inviteTried.set(false);
    this.inviteEmail.set('');
    this.inviteTeam.set(this.teams()[0]?.id ?? '');
    this.inviteRole.set('editor');
    this.inviteOpen.set(true);
  }

  protected inviteIssueList(): InviteIssue[] {
    return inviteIssues(this.inviteDraft(), this.people(), this.org().seatLimit, this.teams().map((team) => team.id));
  }

  protected inviteError(field: 'email' | 'team' | 'role'): string {
    if (!this.inviteTried()) return '';
    const issues = this.inviteIssueList();
    localeSignal();
    if (field === 'email' && issues.includes('email')) return t('teamRequired');
    if (field === 'email' && issues.includes('emailInvalid')) return t('teamEmailInvalid');
    if (field === 'email' && issues.includes('duplicate')) return t('teamEmailDuplicate');
    if (field === 'team' && issues.includes('team')) return t('teamRequired');
    if (field === 'role' && issues.includes('role')) return t('teamRequired');
    return '';
  }

  protected sendInvite(): void {
    this.inviteTried.set(true);
    const issues = this.inviteIssueList();
    if (issues.length) {
      this.inviteModal()?.reject();
      return;
    }
    const email = this.inviteEmail().trim();
    const local = email.split('@')[0] ?? email;
    const person: TeamPerson = {
      id: `p-new-${nextPerson++}`,
      name: local,
      email,
      teamId: this.inviteTeam(),
      title: t('teamStatusInvited'),
      role: this.inviteRole() as TeamAssignableRole,
      status: 'invited',
      lastSeen: null,
    };
    this.people.update((rows) => [...rows, person]);
    this.inviteOpen.set(false);
    this.notice.success(t('teamInvited').replace('{email}', email));
  }

  protected openTeam(): void {
    this.teamTried.set(false);
    this.teamName.set('');
    this.teamSummary.set('');
    this.teamLead.set(this.people().find((person) => person.status === 'active')?.id ?? '');
    this.teamOpen.set(true);
  }

  protected teamError(field: TeamIssue): string {
    if (!this.teamTried()) return '';
    localeSignal();
    return teamIssues(this.teamDraft(), this.people()).includes(field) ? t('teamRequired') : '';
  }

  protected saveTeam(): void {
    this.teamTried.set(true);
    if (teamIssues(this.teamDraft(), this.people()).length) {
      this.teamModal()?.reject();
      return;
    }
    const leadId = this.teamLead();
    const id = `team-${nextTeam++}`;
    const team: TeamGroup = {
      id,
      name: this.teamName().trim(),
      summary: this.teamSummary().trim() || t('teamNewTeamHint'),
      leadId,
      tone: nextTone(this.teams()),
      openWork: 0,
      load: 0,
      tasks: [],
    };
    this.people.update((rows) => rows.map((row) => (row.id === leadId ? { ...row, teamId: id } : row)));
    this.teams.update((teams) => [
      ...teams.map((item) => {
        if (item.leadId !== leadId) return item;
        const next = this.people().find((person) => person.teamId === item.id && person.id !== leadId && person.status === 'active');
        return { ...item, leadId: next?.id ?? '' };
      }),
      team,
    ]);
    this.teamOpen.set(false);
    this.tab.set('groups');
    this.notice.success(t('teamTeamCreated').replace('{name}', team.name));
  }

  protected openOrg(): void {
    this.orgTried.set(false);
    this.orgName.set(this.org().name);
    this.orgSummary.set(this.org().summary);
    this.orgOpen.set(true);
  }

  protected orgError(): string {
    if (!this.orgTried()) return '';
    localeSignal();
    const draft: OrgDraft = { name: this.orgName(), summary: this.orgSummary() };
    return orgIssues(draft).includes('name' as OrgIssue) ? t('teamRequired') : '';
  }

  protected saveOrg(): void {
    this.orgTried.set(true);
    const draft: OrgDraft = { name: this.orgName(), summary: this.orgSummary() };
    if (orgIssues(draft).length) {
      this.orgModal()?.reject();
      return;
    }
    this.org.update((org) => ({ ...org, name: draft.name.trim(), summary: draft.summary.trim() }));
    this.orgOpen.set(false);
    this.notice.success(t('teamOrgSaved'));
  }

  private inviteDraft(): InviteDraft {
    return { email: this.inviteEmail(), teamId: this.inviteTeam(), role: this.inviteRole() };
  }

  private teamDraft(): TeamDraft {
    return { name: this.teamName(), summary: this.teamSummary(), leadId: this.teamLead() };
  }
}
