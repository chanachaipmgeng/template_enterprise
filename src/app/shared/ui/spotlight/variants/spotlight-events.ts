import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SpotlightComponent } from '../spotlight';
import type { SpotlightItem } from '../spotlight-model';
import { SPOTLIGHT_EVENTS } from '../spotlight-samples';

/**
 * Upcoming events: each row starts with a date block (day over the short month, in the language of the page), and the
 * media card shows the seats left as its badge, the time and the place as lines, and a round arrow for the sign-up.
 * Give each item a `date`. The block does not register anyone: the page reacts to `ctaClicked`.
 */
@Component({
  selector: 'app-spotlight-events',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpotlightComponent],
  template: `
    <app-spotlight
      kind="events"
      [items]="items()"
      [(active)]="active"
      [eyebrow]="eyebrow() || copy().eyebrow"
      [heading]="heading() || copy().heading"
      [level]="level()"
      [autoplayMs]="autoplayMs()"
      [loading]="loading()"
      (picked)="picked.emit($event)"
      (ctaClicked)="ctaClicked.emit($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SpotlightEventsComponent {
  readonly items = input<readonly SpotlightItem[]>(SPOTLIGHT_EVENTS);
  /** Id of the chosen event. */
  readonly active = model('');
  readonly eyebrow = input('');
  readonly heading = input('');
  readonly level = input(2);
  readonly autoplayMs = input(6000);
  readonly loading = input(false);
  /** The person chose an item. Autoplay does not report here. */
  readonly picked = output<SpotlightItem>();
  readonly ctaClicked = output<SpotlightItem>();

  protected readonly copy = computed(() => (localeSignal(), {
    eyebrow: t('spotEventsEyebrow'),
    heading: t('spotEventsHeading'),
  }));
}
