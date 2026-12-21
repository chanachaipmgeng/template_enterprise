import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../../sf/sf-grid/sf-grid';
import type { BadgeTone } from '../../badge';
import { formatMoney } from '../../chart/chart-model';
import { GridBlockComponent } from '../grid-block';
import { GridRep, GridScoreTone, repScoreTone, withRank } from '../grid-model';
import { GridPersonComponent } from '../grid-person';

const SCORE_BADGE: Record<GridScoreTone, BadgeTone> = { good: 'success', warn: 'warning', bad: 'danger' };

/** Sales leaderboard: rank, revenue, share of target as a progress bar, win rate and a colored score. */
@Component({
  selector: 'app-grid-sales-performance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GridBlockComponent, GridPersonComponent, SfBadgeComponent, SfGridComponent],
  template: `
    <app-grid-block [title]="title()" [subtitle]="subtitle()">
      <app-sf-grid
        [data]="ranked()"
        [columns]="columns()"
        [options]="options"
        [cellTemplates]="{ rank: rankCell, name: nameCell, revenue: revenueCell, winRate: winCell, score: scoreCell }"
      />
    </app-grid-block>

    <ng-template #rankCell let-row>
      <span class="gs-rank" [class.is-top]="row.rank === 1" [attr.aria-label]="row.rank">{{ row.rank }}</span>
    </ng-template>
    <ng-template #nameCell let-row>
      <span class="gs-name">
        <app-grid-person [name]="row.name" />
        @if (row.rank === 1) {
          <app-sf-badge [text]="topLabel()" tone="primary" [pill]="true" motion="none" />
        }
      </span>
    </ng-template>
    <ng-template #revenueCell let-row><span class="gs-money">{{ money(row.revenue) }}</span></ng-template>
    <ng-template #winCell let-row><span class="gs-money">{{ row.winRate }}%</span></ng-template>
    <ng-template #scoreCell let-row>
      <app-sf-badge [text]="'' + row.score" [tone]="badgeTone(row.score)" [pill]="true" motion="none" />
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gs-name { display: inline-flex; align-items: center; gap: var(--space-2); }
    .gs-money { font-variant-numeric: tabular-nums; font-weight: 600; }
    .gs-rank {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--muted) 16%, transparent);
      color: var(--muted);
      font-size: var(--text-sm);
      font-variant-numeric: tabular-nums;
      font-weight: 700;
    }
    .gs-rank.is-top {
      background: linear-gradient(135deg, var(--primary), var(--primary-bright));
      color: var(--on-primary);
    }
  `,
})
export class GridSalesPerformanceComponent {
  readonly rows = input.required<GridRep[]>();
  readonly title = input('');
  readonly subtitle = input('');

  /** Highest revenue first. */
  protected readonly ranked = computed(() => withRank(this.rows()).sort((a, b) => a.rank - b.rank));

  protected readonly options = listGridOptions({
    pageSize: 6,
    pageSizes: false,
    search: false,
    resizable: false,
    motion: 'none',
  });

  protected readonly topLabel = computed(() => {
    localeSignal();
    return t('gridTopRep');
  });

  protected readonly columns = computed<SfGridColumn[]>(() => {
    localeSignal();
    return [
      { field: 'rank', headerText: t('gridRepRank'), width: 90 },
      { field: 'name', headerText: t('gridRepName'), width: 240 },
      { field: 'revenue', headerText: t('gridRepRevenue'), width: 130, textAlign: 'Right' },
      { field: 'deals', headerText: t('gridRepDeals'), width: 90, textAlign: 'Right' },
      { field: 'percent', headerText: t('gridRepTarget'), width: 170, cellType: 'progress' },
      { field: 'winRate', headerText: t('gridRepWin'), width: 130, textAlign: 'Right' },
      { field: 'score', headerText: t('gridRepScore'), width: 100, textAlign: 'Center' },
    ];
  });

  protected money(value: number): string {
    return formatMoney(value, '฿', 0);
  }

  protected badgeTone(score: number): BadgeTone {
    return SCORE_BADGE[repScoreTone(score)];
  }
}
