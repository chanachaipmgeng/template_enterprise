import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SpotlightComponent } from '../spotlight';
import { sortNotices, type SpotlightItem } from '../spotlight-model';
import { SPOTLIGHT_NOTICES } from '../spotlight-samples';

/**
 * The notices without the media card, for a narrow sidebar or a dashboard: the sorted list and, under it, a short strip
 * for the chosen notice with its lines and a button. There is no autoplay and no progress bar. Pressing the button marks
 * the notice as read and reports `ctaClicked`.
 */
@Component({
  selector: 'app-spotlight-compact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpotlightComponent],
  template: `
    <app-spotlight
      kind="notices"
      [media]="false"
      [autoplayMs]="0"
      [items]="shown()"
      [(active)]="active"
      [eyebrow]="eyebrow() || copy().eyebrow"
      [heading]="heading() || copy().heading"
      [level]="level()"
      [loading]="loading()"
      (picked)="picked.emit($event)"
      (ctaClicked)="open($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SpotlightCompactComponent {
  readonly items = input<readonly SpotlightItem[]>(SPOTLIGHT_NOTICES);
  /** Id of the chosen notice. */
  readonly active = model('');
  readonly eyebrow = input('');
  readonly heading = input('');
  readonly level = input(2);
  readonly loading = input(false);
  /** The person chose an item. Autoplay does not report here. */
  readonly picked = output<SpotlightItem>();
  readonly ctaClicked = output<SpotlightItem>();

  private readonly read = signal<ReadonlySet<string>>(new Set());

  protected readonly copy = computed(() => (localeSignal(), {
    eyebrow: t('spotNoticesEyebrow'),
    heading: t('spotCompactHeading'),
  }));

  protected readonly shown = computed(() => {
    const read = this.read();
    return sortNotices(this.items()).map((item) => ({ ...item, unread: !!item.unread && !read.has(item.id) }));
  });

  protected open(item: SpotlightItem): void {
    this.read.update((set) => new Set(set).add(item.id));
    this.ctaClicked.emit(item);
  }
}
