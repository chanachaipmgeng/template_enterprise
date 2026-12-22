import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListActionComponent } from '../../list/list-action';
import { ListLeadComponent, type ListLeadTone } from '../../list/list-lead';
import { CountUpDirective } from '../../../motion/count-up';
import { TileComponent } from '../tile-card';
import { TileSearchComponent, TileSwitchComponent } from '../tile-controls';
import { TileGridComponent } from '../tile-grid';
import { TileMetaComponent, type TileFact } from '../tile-meta';
import { filterJobs, nextVisible, visibleSlice } from '../tile-model';
import { TileToolbarComponent } from '../tile-toolbar';

export interface TileJob {
  id: string;
  title: string;
  company: string;
  reviews: number;
  /** Experience asked for, for example `0-2 yrs`. */
  experience: string;
  /** Pay as text, for example `8-12 Lacs PA`. */
  salary: string;
  location: string;
  remote?: boolean;
  /** Posting age as text, for example `2 วันก่อน`. */
  posted: string;
  openings: number;
  applicants: number;
  favorite?: boolean;
  bookmarked?: boolean;
  applied?: boolean;
}

const TONES: readonly ListLeadTone[] = ['primary', 'violet', 'teal', 'amber', 'coral', 'cyan'];

/**
 * Job tiles in a grid: company tile, title, favorite toggle, experience, pay and place, posting facts, then apply and
 * bookmark. Search and "remote only" filter the list, a count line says how many matched, and "load more" shows
 * `pageSize` more tiles at a time. Favorite, bookmark and apply write back to `items`.
 */
@Component({
  selector: 'app-tile-jobs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CountUpDirective,
    TileToolbarComponent,
    TileSearchComponent,
    TileSwitchComponent,
    TileGridComponent,
    TileComponent,
    TileMetaComponent,
    ListLeadComponent,
    ListActionComponent,
  ],
  template: `
    <app-tile-toolbar>
      <span class="tj-count" aria-live="polite" [appCountUp]="found()">{{ found() }}</span>
      <app-tile-switch [checked]="remoteOnly()" [label]="copy().remote" (checkedChange)="onRemote($event)" />
      <app-tile-search [value]="query()" (valueChange)="onQuery($event)" />
    </app-tile-toolbar>

    <app-tile-grid layout="grid" min="320px" [label]="label()" [empty]="!matched().length">
      @for (job of shown(); track job.id; let i = $index) {
        <app-tile animate.leave="ui-leave" [index]="i">
          <app-list-lead lead glyph="building" size="lg" shape="square" [tone]="tone(i)" />
          <span head>{{ job.title }}</span>
          <app-list-action trail icon="heart" [label]="copy().favorite" [pressed]="!!job.favorite" (click)="toggle(job.id, 'favorite')" />
          <app-tile-meta meta [facts]="companyFacts(job)" />
          <app-tile-meta [facts]="roleFacts(job)" />
          <app-tile-meta [labelled]="true" [facts]="postFacts(job)" />

          <button foot type="button" class="e-btn e-primary e-small ui-motion ui-press" [disabled]="!!job.applied" (click)="apply(job)">
            {{ job.applied ? copy().applied : copy().apply }}
          </button>
          <app-list-action foot class="tj-mark" icon="bookmark" [label]="copy().bookmark" [pressed]="!!job.bookmarked" (click)="toggle(job.id, 'bookmarked')" />
        </app-tile>
      }
    </app-tile-grid>

    @if (hasMore()) {
      <div class="tj-more">
        <button type="button" class="e-btn e-outline ui-motion ui-press" (click)="loadMore()">{{ copy().more }}</button>
      </div>
    }
  `,
  styles: `
    :host { display: grid; gap: var(--space-4); min-width: 0; }
    .tj-count { margin-inline-end: auto; color: var(--ink); font-size: var(--text-md); font-weight: 700; }
    .tj-mark { margin-inline-start: auto; }
    .tj-more { display: flex; justify-content: center; }
  `,
})
export class TileJobsComponent {
  readonly items = model.required<readonly TileJob[]>();
  readonly label = input('ตำแหน่งงาน');
  /** Tiles shown first, and added by each "load more" press. */
  readonly pageSize = input(3);
  readonly applied = output<TileJob>();

  protected readonly query = signal('');
  protected readonly remoteOnly = signal(false);
  private readonly count = signal(0);

  protected readonly matched = computed(() =>
    filterJobs(this.items(), { query: this.query(), remoteOnly: this.remoteOnly() }),
  );
  protected readonly limit = computed(() => Math.max(this.count(), this.pageSize()));
  protected readonly shown = computed(() => visibleSlice(this.matched(), this.limit()));
  protected readonly hasMore = computed(() => this.shown().length < this.matched().length);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      remote: t('tileRemoteOnly'),
      favorite: t('tileFavorite'),
      bookmark: t('tileBookmark'),
      apply: t('tileApply'),
      applied: t('tileApplied'),
      more: t('tileLoadMore'),
      found: t('tileJobsFound'),
      reviews: t('tileReviews'),
      openings: t('tileOpenings'),
      applicants: t('tileApplicants'),
    };
  });

  protected readonly found = computed(() => this.copy().found.replace('{n}', String(this.matched().length)));

  protected tone(index: number): ListLeadTone {
    return TONES[index % TONES.length] ?? 'primary';
  }

  protected companyFacts(job: TileJob): TileFact[] {
    return [
      { icon: 'building', text: job.company },
      { icon: 'chat', text: `${job.reviews} ${this.copy().reviews}` },
    ];
  }

  protected roleFacts(job: TileJob): TileFact[] {
    return [
      { icon: 'briefcase', text: job.experience },
      { icon: 'money', text: job.salary },
      { icon: 'location', text: job.location },
    ];
  }

  protected postFacts(job: TileJob): TileFact[] {
    const copy = this.copy();
    return [
      { icon: 'clock', text: job.posted },
      { label: copy.openings, text: String(job.openings) },
      { label: copy.applicants, text: String(job.applicants) },
    ];
  }

  protected onQuery(value: string): void {
    this.query.set(value);
    this.count.set(0);
  }

  protected onRemote(value: boolean): void {
    this.remoteOnly.set(value);
    this.count.set(0);
  }

  protected loadMore(): void {
    this.count.set(nextVisible(this.limit(), this.matched().length, this.pageSize()));
  }

  protected toggle(id: string, key: 'favorite' | 'bookmarked'): void {
    this.items.update((list) => list.map((job) => (job.id === id ? { ...job, [key]: !job[key] } : job)));
  }

  protected apply(job: TileJob): void {
    this.items.update((list) => list.map((row) => (row.id === job.id ? { ...row, applied: true } : row)));
    this.applied.emit({ ...job, applied: true });
  }
}
