import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { RatingStarsComponent } from '../rating-stars';

/**
 * One customer review: avatar and name, a tag, the stars with title and date, text with "read more",
 * and Helpful / Report buttons. Helpful is a one-time mark, shown as pressed and counted.
 */
@Component({
  selector: 'app-rating-review',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent, RatingStarsComponent, SfButtonComponent],
  template: `
    <article class="rv">
      <header class="rv-head">
        <app-person-avatar [personId]="personId()" [name]="name()" [avatarUrl]="avatarUrl()" size="md" />
        <div class="rv-who">
          <span class="rv-name">{{ name() }}</span>
          @if (joined()) {
            <span class="rv-sub">{{ joined() }}</span>
          }
        </div>
        @if (tag()) {
          <span class="rv-tag">{{ tag() }}</span>
        }
      </header>

      <div class="rv-meta">
        <app-rating-stars [value]="rating()" [readonly]="true" size="sm" />
        @if (title()) {
          <strong class="rv-title">{{ title() }}</strong>
        }
        @if (date()) {
          <span class="rv-date">{{ date() }}</span>
        }
      </div>

      <p class="rv-body" [class.is-clamped]="clamped()" [id]="bodyId">{{ body() }}</p>
      @if (long()) {
        <button
          type="button"
          class="rv-more ui-press"
          [attr.aria-expanded]="expanded()"
          [attr.aria-controls]="bodyId"
          (click)="expanded.set(!expanded())"
        >
          {{ expanded() ? copy().less : copy().more }}
        </button>
      }

      <footer class="rv-foot">
        <span class="rv-count">{{ helpfulText() }}</span>
        <span class="rv-actions">
          <app-sf-button
            [content]="copy().helpful"
            [variant]="marked() ? 'primary' : 'outline'"
            size="small"
            [stateMotion]="true"
            (clicked)="markHelpful()"
          />
          <app-sf-button [content]="copy().report" variant="flat" size="small" [stateMotion]="true" (clicked)="reported.emit()" />
        </span>
      </footer>
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rv {
      display: grid;
      gap: var(--space-3);
      padding: var(--space-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .rv-head { display: flex; align-items: center; gap: var(--space-3); }
    .rv-who { display: grid; min-width: 0; flex: 1; }
    .rv-name { overflow: hidden; color: var(--ink); font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
    .rv-sub { color: var(--muted); font-size: var(--text-sm); }
    .rv-tag {
      padding: 2px var(--space-2);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary) 14%, transparent);
      color: var(--primary-bright);
      font-size: var(--text-sm);
      font-weight: 600;
      white-space: nowrap;
    }
    .rv-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }
    .rv-title { color: var(--ink); font-size: var(--text-md); }
    .rv-date { color: var(--muted); font-size: var(--text-sm); }
    .rv-body { margin: 0; color: var(--ink); font-size: var(--text-md); line-height: 1.6; }
    .rv-body.is-clamped {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
    .rv-more {
      justify-self: start;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      border-radius: var(--radius-xs);
    }
    .rv-more:hover { text-decoration: underline; }
    .rv-more:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .rv-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .rv-count { color: var(--muted); font-size: var(--text-sm); }
    .rv-actions { display: inline-flex; align-items: center; gap: var(--space-2); }
  `,
})
export class RatingReviewComponent {
  private static nextId = 0;
  protected readonly bodyId = `rating-review-${RatingReviewComponent.nextId++}`;

  readonly name = input.required<string>();
  readonly personId = input<string | null>(null);
  readonly avatarUrl = input<string | null>(null);
  /** For example "Joined 2022". */
  readonly joined = input('');
  readonly tag = input('');
  readonly rating = input(0);
  readonly title = input('');
  readonly date = input('');
  readonly body = input('');
  readonly helpfulCount = input(0);
  /** Longer text gets a "read more" toggle. */
  readonly collapseAt = input(180);

  readonly helpful = output<void>();
  readonly reported = output<void>();

  protected readonly expanded = signal(false);
  protected readonly marked = signal(false);

  protected readonly long = computed(() => this.body().length > this.collapseAt());
  protected readonly clamped = computed(() => this.long() && !this.expanded());
  protected readonly shownCount = computed(() => this.helpfulCount() + (this.marked() ? 1 : 0));

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      helpful: t('ratingHelpful'),
      report: t('ratingReport'),
      more: t('ratingReadMore'),
      less: t('ratingReadLess'),
      people: t('ratingPeopleHelpful'),
    };
  });

  protected readonly helpfulText = computed(() => {
    const n = this.shownCount();
    return n > 0 ? this.copy().people.replace('{n}', n.toLocaleString()) : '';
  });

  protected markHelpful(): void {
    if (this.marked()) return;
    this.marked.set(true);
    this.helpful.emit();
  }
}
