import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  CardAvatarsComponent,
  ListGlyphComponent,
  TileComponent,
  TileGridComponent,
  TileMetaComponent,
  type TileFact,
} from '../../../shared/ui';
import type { TeamGroup } from './team-workspace-model';

export interface TeamGroupsCopy {
  tabGroups: string;
  viewPeople: string;
  newTeam: string;
  newTeamHint: string;
}

export interface TeamGroupCard {
  team: TeamGroup;
  mark: string;
  tone: string;
  memberNames: readonly string[];
  facts: readonly TileFact[];
  leadLine: string;
}

/** Groups pane: team tiles and the create-team card. */
@Component({
  selector: 'app-team-workspace-groups',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileGridComponent, TileComponent, TileMetaComponent, CardAvatarsComponent, ListGlyphComponent],
  template: `
    <app-tile-grid layout="grid" min="260px" [label]="copy().tabGroups">
      @for (card of cards(); track card.team.id; let i = $index) {
        <app-tile [index]="i">
          <span lead class="tw-mark" [style.--tone]="card.tone" aria-hidden="true">{{ card.mark }}</span>
          <button head type="button" class="tw-team-name ui-btn-reset ui-focus" (click)="teamOpened.emit(card.team.id)">
            {{ card.team.name }}
          </button>
          <app-card-avatars trail [names]="card.memberNames" [max]="3" />
          <app-tile-meta meta [facts]="card.facts" />
          <p class="tw-team-sum">{{ card.team.summary }}</p>
          <ul class="tw-tasks">
            @for (task of card.team.tasks; track task) {
              <li>{{ task }}</li>
            }
          </ul>
          <div foot class="tw-team-foot">
            <span>{{ card.leadLine }}</span>
            <button type="button" class="e-btn ui-press" (click)="teamOpened.emit(card.team.id)">{{ copy().viewPeople }}</button>
          </div>
        </app-tile>
      }
    </app-tile-grid>
    <button type="button" class="tw-new ui-panel ui-motion ui-lift ui-press" (click)="createRequested.emit()">
      <span class="tw-new-icon" aria-hidden="true"><app-list-glyph name="plus" /></span>
      <strong>{{ copy().newTeam }}</strong>
      <span class="ui-note">{{ copy().newTeamHint }}</span>
    </button>
  `,
  styles: `:host { display: contents; }`,
})
export class TeamWorkspaceGroupsComponent {
  readonly copy = input.required<TeamGroupsCopy>();
  readonly cards = input<readonly TeamGroupCard[]>([]);
  readonly teamOpened = output<string>();
  readonly createRequested = output<void>();
}
