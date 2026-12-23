import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import { localeSignal, t } from '../../../core/i18n';
import { ShellNotice } from '../../../core/shell-notice';
import { ThemeService } from '../../../core/theme.service';
import { chartPalette } from '../../../shared/sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../shared/sf/sf-chart/sf-chart';
import { SF_CHART_STACK_PROVIDERS } from '../../../shared/sf/sf-chart/sf-chart.providers';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import { SfHeatMapComponent } from '../../../shared/sf/sf-heatmap/sf-heatmap';
import { SfProgressBarComponent } from '../../../shared/sf/sf-progress-bar/sf-progress-bar';
import {
  CardAvatarsComponent,
  ChartCardComponent,
  ChartLegendComponent,
  FormFieldComponent,
  HeaderTabsNavComponent,
  ListFrameComponent,
  ListGlyphComponent,
  ListMenuComponent,
  ListRowComponent,
  ModalActionsComponent,
  ModalComponent,
  ModalFormComponent,
  PersonAvatarComponent,
  StatCardComponent,
  StatGridComponent,
  StatusBadgeComponent,
  TileComponent,
  TileGridComponent,
  TileMetaComponent,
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
  nextTone,
  onlineCount,
  openWorkTotal,
  orgIssues,
  personById,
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
    CardAvatarsComponent,
    ChartCardComponent,
    ChartLegendComponent,
    FormFieldComponent,
    HeaderTabsNavComponent,
    ListFrameComponent,
    ListGlyphComponent,
    ListMenuComponent,
    ListRowComponent,
    ModalActionsComponent,
    ModalComponent,
    ModalFormComponent,
    PersonAvatarComponent,
    SfChartComponent,
    SfDropdownComponent,
    SfHeatMapComponent,
    SfProgressBarComponent,
    StatCardComponent,
    StatGridComponent,
    StatusBadgeComponent,
    TileComponent,
    TileGridComponent,
    TileMetaComponent,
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
      <p class="tw-lead">{{ summary() }}</p>

      @for (pane of [tabId()]; track pane) {
        <div class="tw-pane ui-rise">
          @if (pane === 'overview') {
            <app-stat-grid>
              <app-stat-card [label]="copy().statPeople" [value]="peopleValue()" icon="e-icons e-people" accent="primary" [index]="0" />
              <app-stat-card [label]="copy().statOnline" [value]="onlineValue()" icon="e-icons e-clock" accent="teal" [index]="1" />
              <app-stat-card [label]="copy().statInvites" [value]="inviteValue()" icon="e-icons e-comment-show" accent="amber" [index]="2" />
            </app-stat-grid>

            <div class="tw-overview">
              <article class="tw-org ui-panel ui-rise" [style.--i]="1">
                <header class="tw-org-head">
                  <span class="tw-mark" aria-hidden="true">{{ orgMark() }}</span>
                  <div class="tw-org-copy">
                    <h3>{{ org().name }}</h3>
                    <p class="ui-note">{{ org().summary }}</p>
                  </div>
                  <button type="button" class="e-btn ui-press" (click)="openOrg()">{{ copy().edit }}</button>
                </header>
                <dl class="tw-facts">
                  <div>
                    <dt>{{ copy().plan }}</dt>
                    <dd>{{ org().plan }}</dd>
                  </div>
                  <div>
                    <dt>{{ copy().seats }}</dt>
                    <dd class="tabular-nums">{{ seatLine() }}</dd>
                  </div>
                  <div>
                    <dt>{{ copy().teams }}</dt>
                    <dd class="tabular-nums">{{ teams().length }}</dd>
                  </div>
                  <div>
                    <dt>{{ copy().openWork }}</dt>
                    <dd class="tabular-nums">{{ openWork() }}</dd>
                  </div>
                </dl>
                <app-sf-progress-bar [value]="seatFill()" tone="Info" [attr.aria-label]="copy().seatMeter" />
                <p class="ui-note">{{ seatNote() }}</p>
              </article>

              <app-chart-card [title]="copy().workTitle" [subtitle]="copy().workSub" [value]="workTotal()" [showAction]="false">
                @defer (on viewport) {
                  <app-sf-chart
                    [series]="workSeries()"
                    [primaryXAxis]="categoryAxis"
                    [primaryYAxis]="valueAxis"
                    [options]="chartOptions"
                    height="220px"
                    motion="none"
                  />
                } @placeholder {
                  <div class="tw-chart-slot"></div>
                }
                <app-chart-legend cardFooter position="bottom" [items]="workLegend()" [(hidden)]="hiddenTeams" />
              </app-chart-card>

              <article class="tw-heat ui-panel ui-rise" [style.--i]="2">
                <header>
                  <h3>{{ copy().heatTitle }}</h3>
                  <p class="ui-note">{{ copy().heatSub }}</p>
                </header>
                <div class="tw-heat-map">
                  <app-sf-heatmap
                    [data]="heatRows()"
                    [xLabels]="hourLabels()"
                    [yLabels]="dayLabels()"
                    [palette]="heatPalette()"
                    paletteType="Gradient"
                    [showLabels]="false"
                    [tooltip]="true"
                    [selection]="false"
                    height="280px"
                    motion="none"
                  />
                </div>
              </article>

              <app-list [label]="copy().changesTitle" [empty]="changes().length === 0" [emptyLabel]="copy().changesEmpty">
                <div header class="tw-list-head">
                  <h3>{{ copy().changesTitle }}</h3>
                  <p class="ui-note">{{ copy().changesSub }}</p>
                </div>
                @for (item of changes(); track item.id; let i = $index) {
                  <app-list-row
                    [index]="i"
                    [title]="changeTitle(item.personId)"
                    [subtitle]="item.text"
                    [meta]="when(item.at)"
                    [interactive]="true"
                    (activated)="showPerson(item.personId)"
                  >
                    <app-person-avatar lead [personId]="item.personId" [name]="personName(item.personId)" size="sm" />
                  </app-list-row>
                }
              </app-list>
            </div>
          }

          @if (pane === 'people') {
            <app-list [label]="copy().tabPeople" [empty]="visiblePeople().length === 0" [emptyLabel]="copy().peopleEmpty">
              <div header class="tw-tools">
                <label class="tw-search">
                  <app-list-glyph name="search" />
                  <input
                    class="e-input"
                    type="search"
                    [value]="query()"
                    [placeholder]="copy().search"
                    [attr.aria-label]="copy().search"
                    (input)="query.set(read($event))"
                  />
                </label>
                <app-sf-dropdown
                  class="tw-filter"
                  [data]="teamFilterData()"
                  [value]="teamFilter()"
                  [attr.aria-label]="copy().filterTeam"
                  (valueChange)="teamFilter.set($event)"
                />
                <app-sf-dropdown
                  class="tw-filter"
                  [data]="statusFilterData()"
                  [value]="statusFilter()"
                  [attr.aria-label]="copy().filterStatus"
                  (valueChange)="setStatusFilter($event)"
                />
              </div>
              @for (person of visiblePeople(); track person.id; let i = $index) {
                <div [id]="'team-person-' + person.id" tabindex="-1" class="tw-person">
                  <app-list-row
                    [index]="i"
                    [title]="personTitle(person)"
                    [subtitle]="person.email"
                    [description]="personLine(person)"
                    [meta]="seen(person)"
                    [selected]="focusId() === person.id"
                  >
                    <app-person-avatar lead [personId]="person.id" [name]="person.name" size="md" />
                    <div trail class="tw-trail">
                      <app-status-badge
                        [label]="person.status === 'invited' ? copy().invited : copy().active"
                        [tone]="person.status === 'invited' ? 'warning' : 'success'"
                      />
                      @if (canChangeRole(person)) {
                        <app-sf-dropdown
                          class="tw-role"
                          width="128px"
                          [data]="roleData()"
                          [value]="person.role"
                          [attr.aria-label]="roleLabel(person)"
                          (valueChange)="setRole(person, $event)"
                        />
                      } @else {
                        <span class="tw-locked">{{ copy().roleLocked }}</span>
                      }
                      @if (canRemove(person)) {
                        <app-list-menu [items]="removeItems()" [label]="copy().remove" (picked)="removePerson(person)" />
                      }
                    </div>
                  </app-list-row>
                </div>
              }
            </app-list>
          }

          @if (pane === 'groups') {
            <app-tile-grid layout="grid" min="260px" [label]="copy().tabGroups">
              @for (team of teams(); track team.id; let i = $index) {
                <app-tile [index]="i">
                  <span lead class="tw-mark" [style.--tone]="tone(team.tone)" aria-hidden="true">{{ teamMark(team) }}</span>
                  <button head type="button" class="tw-team-name ui-btn-reset ui-focus" (click)="openTeamPeople(team.id)">
                    {{ team.name }}
                  </button>
                  <app-card-avatars trail [names]="memberNames(team.id)" [max]="3" />
                  <app-tile-meta meta [facts]="teamFacts(team)" />
                  <p class="tw-team-sum">{{ team.summary }}</p>
                  <ul class="tw-tasks">
                    @for (task of team.tasks; track task) {
                      <li>{{ task }}</li>
                    }
                  </ul>
                  <div foot class="tw-team-foot">
                    <span>{{ leadLine(team) }}</span>
                    <button type="button" class="e-btn ui-press" (click)="openTeamPeople(team.id)">{{ copy().viewPeople }}</button>
                  </div>
                </app-tile>
              }
            </app-tile-grid>
            <button type="button" class="tw-new ui-panel ui-motion ui-lift ui-press" (click)="openTeam()">
              <span class="tw-new-icon" aria-hidden="true"><app-list-glyph name="plus" /></span>
              <strong>{{ copy().newTeam }}</strong>
              <span class="ui-note">{{ copy().newTeamHint }}</span>
            </button>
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
  styles: `
    :host { display: block; min-width: 0; }
    .tw { display: grid; gap: var(--space-3); min-width: 0; }
    .tw-lead, .tw-team-sum, .tw-locked { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .tw-pane { display: grid; gap: var(--space-3); min-width: 0; }
    .tw-overview {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
      gap: var(--space-3);
      min-width: 0;
    }
    .tw-org, .tw-heat { --panel-pad: var(--space-5); display: grid; gap: var(--space-3); align-content: start; min-width: 0; }
    .tw-org-head { display: flex; gap: var(--space-3); align-items: flex-start; min-width: 0; }
    .tw-org-copy { display: grid; gap: var(--space-1); min-width: 0; flex: 1 1 auto; }
    .tw-org-copy h3, .tw-heat h3, .tw-list-head h3 { margin: 0; font-size: var(--text-lg); }
    .tw-mark {
      --tone: var(--primary-bright);
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, var(--tone) 18%, transparent);
      color: var(--tone);
      font-size: var(--text-sm);
      font-weight: 700;
    }
    .tw-facts {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-2);
      margin: 0;
    }
    .tw-facts div {
      display: grid;
      gap: var(--space-1);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, var(--ink) 4%, transparent);
    }
    .tw-facts dt { color: var(--muted); font-size: var(--text-xs); }
    .tw-facts dd { margin: 0; font-weight: 700; }
    .tw-heat-map { min-width: 0; overflow-x: auto; }
    .tw-chart-slot { height: 220px; }
    .tw-list-head { display: grid; gap: var(--space-1); }
    .tw-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .tw-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-width: 0; color: var(--muted); }
    .tw-search input { width: 100%; }
    .tw-filter { width: 10rem; }
    .tw-person:focus { outline: none; }
    .tw-person:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-nested); }
    .tw-trail { display: flex; align-items: center; gap: var(--space-2); }
    .tw-role { width: 128px; }
    .tw-team-name {
      padding: 0;
      color: inherit;
      font: inherit;
      font-weight: 700;
      text-align: start;
      cursor: pointer;
    }
    .tw-tasks { margin: 0; padding-inline-start: var(--space-4); color: var(--muted); font-size: var(--text-sm); }
    .tw-team-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); align-items: center; width: 100%; color: var(--muted); font-size: var(--text-sm); }
    .tw-new {
      display: grid;
      justify-items: center;
      gap: var(--space-2);
      width: 100%;
      margin-top: var(--space-3);
      padding: var(--space-5);
      color: inherit;
      text-align: center;
      cursor: pointer;
    }
    .tw-new-icon {
      display: inline-grid;
      place-items: center;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 16%, transparent);
      color: var(--primary-bright);
    }
    .tw-form-error { margin: 0; color: var(--bad); font-size: var(--text-sm); }
    :host ::ng-deep app-status-badge .e-badge {
      padding: var(--space-1) var(--space-2);
      font-size: var(--text-xs);
      line-height: var(--leading-tight);
    }
    @media (max-width: 900px) {
      .tw-overview { grid-template-columns: minmax(0, 1fr); }
      .tw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tw-org-head { flex-wrap: wrap; }
    }
    @media (max-width: 640px) {
      .tw-filter { width: 100%; }
      .tw-role { width: 7.5rem; }
      :host ::ng-deep .tw-person .lr { flex-wrap: wrap; }
      :host ::ng-deep .tw-person .lr-trail { flex: 1 1 100%; justify-content: flex-start; padding-inline-start: calc(2.75rem + var(--space-3)); }
    }
  `,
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

  protected readonly categoryAxis = { valueType: 'Category' as const };
  protected readonly valueAxis = { minimum: 0 };
  protected readonly chartOptions = { legend: { visible: false } };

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
    return this.org().name.trim().slice(0, 1) || 'ท';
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

  /** Syncfusion draws the first heatmap row at the bottom, so reverse to put Monday on top. */
  protected heatRows(): number[][] {
    return [...this.heat()].reverse();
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

  protected changeTitle(personId: string): string {
    return this.personName(personId);
  }

  protected roleLabel(person: TeamPerson): string {
    localeSignal();
    return `${person.name} · ${t(ROLE_KEY[person.role])}`;
  }

  protected memberNames(teamId: string): string[] {
    return membersOf(this.people(), teamId).map((person) => person.name);
  }

  protected teamMark(team: TeamGroup): string {
    return team.name.trim().slice(0, 1) || 'ท';
  }

  protected tone(tone: TeamGroup['tone']): string {
    return toneVar(tone);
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

  protected canChangeRole = canChangeRole;
  protected canRemove = canRemove;

  protected read(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected setStatusFilter(value: string): void {
    if (value === 'active' || value === 'invited' || value === 'all') this.statusFilter.set(value);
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
