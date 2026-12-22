import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { searchItems } from '../../list/list-model';
import { formatMoney } from '../../chart/chart-model';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ListLeadComponent, type ListLeadTone } from '../../list/list-lead';
import { RatingStarsComponent } from '../../rating/rating-stars';
import { CountUpDirective } from '../../../motion/count-up';
import { TileComponent } from '../tile-card';
import { TileSearchComponent } from '../tile-controls';
import { TileGridComponent } from '../tile-grid';
import { TileMetaComponent, type TileFact } from '../tile-meta';
import { TileToolbarComponent } from '../tile-toolbar';

export interface TileBus {
  id: string;
  company: string;
  /** Kind of coach, for example `A/C Seater / Sleeper (2+1)`. */
  kind: string;
  /** Rating from 0 to 5. Halves are drawn as half stars. */
  rating: number;
  reviews: number;
  freeChange?: boolean;
  depart: string;
  arrive: string;
  /** Trip length as text, for example `07:30 hrs`. */
  duration: string;
  seats: number;
  price: number;
}

const TONES: readonly ListLeadTone[] = ['primary', 'teal', 'violet', 'amber', 'coral', 'cyan'];

/**
 * Bus booking tiles: operator tile, name and coach kind, read-only stars with the review count, times, duration and
 * free seats, then "starting at" price and a show-seats button (`seatsRequested`). The toolbar has a search box,
 * the match count and a filter button (`filterRequested`).
 */
@Component({
  selector: 'app-tile-buses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CountUpDirective,
    TileToolbarComponent,
    TileSearchComponent,
    TileGridComponent,
    TileComponent,
    TileMetaComponent,
    ListLeadComponent,
    ListGlyphComponent,
    RatingStarsComponent,
  ],
  template: `
    <app-tile-toolbar [title]="title()">
      <app-tile-search [value]="query()" (valueChange)="query.set($event)" />
      <button type="button" class="e-btn e-flat tb-filter ui-motion ui-press" (click)="filterRequested.emit()">
        <app-list-glyph name="filter" /> {{ copy().filter }}
      </button>
      <span class="tb-count" aria-live="polite" [appCountUp]="found()">{{ found() }}</span>
    </app-tile-toolbar>

    <app-tile-grid [label]="title()" [empty]="!visible().length">
      @for (bus of visible(); track bus.id; let i = $index) {
        <app-tile animate.leave="ui-leave" [index]="i">
          <app-list-lead lead glyph="bus" size="lg" shape="square" [tone]="tone(i)" />
          <span head>{{ bus.company }}</span>
          <span meta class="tb-rate">
            <span class="tb-kind">{{ bus.kind }}</span>
            <app-rating-stars [value]="bus.rating" [readonly]="true" size="sm" />
            <span class="tb-reviews">{{ bus.reviews }} {{ copy().reviews }}</span>
          </span>
          <app-tile-meta [facts]="facts(bus)" />
          @if (bus.freeChange) {
            <span class="ui-tag tb-free" style="--tag-tone: var(--good)">{{ copy().freeChange }}</span>
          }

          <span foot class="tb-price">
            <span class="tb-from">{{ copy().from }}</span>
            <strong>{{ money(bus.price) }}</strong>
          </span>
          <button foot type="button" class="e-btn e-primary e-small tb-seats ui-motion ui-press" (click)="seatsRequested.emit(bus)">
            {{ copy().seats }}
          </button>
        </app-tile>
      }
    </app-tile-grid>
  `,
  styles: `
    :host { display: grid; gap: var(--space-4); min-width: 0; }
    .tb-filter { display: inline-flex; gap: var(--space-2); align-items: center; }
    .tb-count { margin-inline-start: auto; color: var(--muted); font-size: var(--text-sm); font-weight: 600; }
    .tb-rate { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); align-items: center; font-size: var(--text-sm); }
    .tb-kind { color: var(--muted); }
    .tb-reviews { color: var(--muted); }
    .tb-free { justify-self: start; }
    .tb-price { display: inline-flex; gap: var(--space-2); align-items: baseline; color: var(--muted); font-size: var(--text-sm); }
    .tb-price strong { color: var(--ink); font-size: var(--text-xl); font-variant-numeric: tabular-nums; }
    .tb-seats { margin-inline-start: auto; }
  `,
})
export class TileBusesComponent {
  readonly items = input.required<readonly TileBus[]>();
  readonly title = input('รถโดยสาร');
  readonly symbol = input('$');
  readonly seatsRequested = output<TileBus>();
  readonly filterRequested = output<void>();

  protected readonly query = signal('');
  protected readonly visible = computed(() =>
    searchItems(this.items(), this.query(), (bus) => [bus.company, bus.kind]),
  );

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      filter: t('tileFilter'),
      reviews: t('tileReviews'),
      freeChange: t('tileFreeChange'),
      from: t('tileStartingAt'),
      seats: t('tileShowSeats'),
      seatsLeft: t('tileSeats'),
      found: t('tileBusesFound'),
    };
  });

  protected readonly found = computed(() => this.copy().found.replace('{n}', String(this.visible().length)));

  protected tone(index: number): ListLeadTone {
    return TONES[index % TONES.length] ?? 'primary';
  }

  protected money(value: number): string {
    return formatMoney(value, this.symbol());
  }

  protected facts(bus: TileBus): TileFact[] {
    return [
      { icon: 'clock', text: `${bus.depart} - ${bus.arrive}` },
      { icon: 'calendar', text: bus.duration },
      { icon: 'seat', text: `${bus.seats} ${this.copy().seatsLeft}` },
    ];
  }
}
