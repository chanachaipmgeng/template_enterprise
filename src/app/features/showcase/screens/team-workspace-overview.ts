import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../shared/sf/sf-chart/sf-chart';
import { SfHeatMapComponent } from '../../../shared/sf/sf-heatmap/sf-heatmap';
import { SfProgressBarComponent } from '../../../shared/sf/sf-progress-bar/sf-progress-bar';
import {
  ChartCardComponent,
  ChartLegendComponent,
  ListFrameComponent,
  ListRowComponent,
  PersonAvatarComponent,
  StatCardComponent,
  StatGridComponent,
  type ChartLegendItem,
} from '../../../shared/ui';
import type { TeamOrg } from './team-workspace-model';

export interface TeamOverviewCopy {
  statPeople: string;
  statOnline: string;
  statInvites: string;
  edit: string;
  plan: string;
  seats: string;
  teams: string;
  openWork: string;
  seatMeter: string;
  workTitle: string;
  workSub: string;
  heatTitle: string;
  heatSub: string;
  changesTitle: string;
  changesSub: string;
  changesEmpty: string;
}

export interface TeamChangeRow {
  id: string;
  personId: string;
  title: string;
  text: string;
  when: string;
}

/** Overview pane: stats, org card, work chart, heatmap and recent changes. */
@Component({
  selector: 'app-team-workspace-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StatGridComponent,
    StatCardComponent,
    SfProgressBarComponent,
    ChartCardComponent,
    SfChartComponent,
    ChartLegendComponent,
    SfHeatMapComponent,
    ListFrameComponent,
    ListRowComponent,
    PersonAvatarComponent,
  ],
  template: `
    <app-stat-grid>
      <app-stat-card [label]="copy().statPeople" [value]="peopleValue()" icon="e-icons e-people" accent="primary" [index]="0" />
      <app-stat-card [label]="copy().statOnline" [value]="onlineValue()" icon="e-icons e-clock" accent="teal" [index]="1" />
      <app-stat-card [label]="copy().statInvites" [value]="inviteValue()" icon="e-icons e-comment-show" accent="amber" [index]="2" />
    </app-stat-grid>

    <div class="tw-overview ui-split">
      <article class="tw-org ui-panel ui-rise" [style.--i]="1">
        <header class="tw-org-head">
          <span class="tw-mark" aria-hidden="true">{{ orgMark() }}</span>
          <div class="tw-org-copy">
            <h3>{{ org().name }}</h3>
            <p class="ui-note">{{ org().summary }}</p>
          </div>
          <button type="button" class="e-btn ui-press" (click)="editOrg.emit()">{{ copy().edit }}</button>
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
            <dd class="tabular-nums">{{ teamCount() }}</dd>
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
            [title]="item.title"
            [subtitle]="item.text"
            [meta]="item.when"
            [interactive]="true"
            (activated)="personPicked.emit(item.personId)"
          >
            <app-person-avatar lead [personId]="item.personId" [name]="item.title" size="sm" />
          </app-list-row>
        }
      </app-list>
    </div>
  `,
  styles: `:host { display: contents; }`,
})
export class TeamWorkspaceOverviewComponent {
  readonly copy = input.required<TeamOverviewCopy>();
  readonly peopleValue = input('0');
  readonly onlineValue = input('0');
  readonly inviteValue = input('0');
  readonly org = input.required<TeamOrg>();
  readonly orgMark = input('');
  readonly seatLine = input('');
  readonly teamCount = input(0);
  readonly openWork = input(0);
  readonly seatFill = input(0);
  readonly seatNote = input('');
  readonly workTotal = input('0');
  readonly workSeries = input<readonly SfChartSeriesConfig[]>([]);
  readonly workLegend = input<readonly ChartLegendItem[]>([]);
  readonly hiddenTeams = model<readonly string[]>([]);
  readonly heatRows = input<readonly (readonly number[])[]>([]);
  readonly hourLabels = input<readonly string[]>([]);
  readonly dayLabels = input<readonly string[]>([]);
  readonly heatPalette = input<readonly { color: string; value: number }[]>([]);
  readonly changes = input<readonly TeamChangeRow[]>([]);

  readonly editOrg = output<void>();
  readonly personPicked = output<string>();

  protected readonly categoryAxis = { valueType: 'Category' as const };
  protected readonly valueAxis = { minimum: 0 };
  protected readonly chartOptions = { legend: { visible: false } };
}
