import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SpotlightComponent } from '../spotlight';
import type { SpotlightItem } from '../spotlight-model';
import { SPOTLIGHT_STEPS } from '../spotlight-samples';

/**
 * "How it works": numbered steps on the left and a media card for the chosen step on the right. The round arrow reports
 * `ctaClicked`; the page decides where it leads. `autoplayMs` is 6000 by default and 0 turns the rotation off.
 */
@Component({
  selector: 'app-spotlight-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpotlightComponent],
  template: `
    <app-spotlight
      kind="steps"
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
export class SpotlightStepsComponent {
  readonly items = input<readonly SpotlightItem[]>(SPOTLIGHT_STEPS);
  /** Id of the chosen step. */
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
    eyebrow: t('spotStepsEyebrow'),
    heading: t('spotStepsHeading'),
  }));
}
