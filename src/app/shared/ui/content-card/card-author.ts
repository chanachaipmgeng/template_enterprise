import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { PersonAvatarComponent, type PersonAvatarSize } from '../person-avatar/person-avatar';
import { formatCardDate } from './card-model';

/** Author line for a card: an avatar, the name, the role, and optionally a labelled date at the end. */
@Component({
  selector: 'app-card-author',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent],
  template: `
    <app-person-avatar class="ca-avatar ui-pop" [name]="name()" [personId]="name()" [size]="avatarSize()" />
    <span class="ca-copy">
      <strong class="ca-name">{{ name() }}</strong>
      @if (role()) {
        <span class="ca-role">{{ role() }}</span>
      }
    </span>
    @if (dateText(); as text) {
      <span class="ca-date">
        <span class="ca-date-label">{{ copy().date }}</span>
        <time class="ca-date-value" [attr.datetime]="date()">{{ text }}</time>
      </span>
    }
  `,
  styles: `
    :host { display: flex; gap: var(--space-2); align-items: center; min-width: 0; }
    .ca-copy, .ca-date { display: grid; min-width: 0; line-height: var(--leading-snug); }
    .ca-name { overflow: hidden; color: var(--ink); font-size: var(--text-sm); text-overflow: ellipsis; white-space: nowrap; }
    .ca-role, .ca-date-label { color: var(--muted); font-size: var(--text-xs); }
    .ca-date { margin-inline-start: auto; text-align: end; }
    .ca-date-value { color: var(--ink); font-size: var(--text-xs); font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
  `,
})
export class CardAuthorComponent {
  readonly name = input.required<string>();
  readonly role = input('');
  /** ISO date, for example `2026-04-17`. */
  readonly date = input('');
  readonly size = input<'sm' | 'md'>('md');

  protected readonly avatarSize = computed<PersonAvatarSize>(() => (this.size() === 'sm' ? 'sm' : 'md'));
  protected readonly copy = computed(() => {
    localeSignal();
    return { date: t('cardDate') };
  });
  protected readonly dateText = computed(() => formatCardDate(this.date(), localeSignal()));
}
