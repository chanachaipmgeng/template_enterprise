import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SpotlightComponent } from '../spotlight';
import { formatSpotlightDate, sortNotices, type SpotlightItem } from '../spotlight-model';
import { SPOTLIGHT_NOTICES } from '../spotlight-samples';

/**
 * Announcements: pinned notices come first and then the newest. A row has a category chip, a "pinned" label and, when
 * the notice is unread, a dot (with text for screen readers) and a bold title. The media card shows the publish date
 * as its badge. Pressing the round arrow marks that notice as read and reports `ctaClicked`.
 */
@Component({
  selector: 'app-spotlight-notices',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpotlightComponent],
  template: `
    <app-spotlight
      kind="notices"
      [items]="shown()"
      [(active)]="active"
      [eyebrow]="eyebrow() || copy().eyebrow"
      [heading]="heading() || copy().heading"
      [level]="level()"
      [autoplayMs]="autoplayMs()"
      [loading]="loading()"
      (picked)="picked.emit($event)"
      (ctaClicked)="open($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SpotlightNoticesComponent {
  readonly items = input<readonly SpotlightItem[]>(SPOTLIGHT_NOTICES);
  /** Id of the chosen notice. */
  readonly active = model('');
  readonly eyebrow = input('');
  readonly heading = input('');
  readonly level = input(2);
  readonly autoplayMs = input(6000);
  readonly loading = input(false);
  /** The person chose an item. Autoplay does not report here. */
  readonly picked = output<SpotlightItem>();
  readonly ctaClicked = output<SpotlightItem>();

  private readonly read = signal<ReadonlySet<string>>(new Set());

  protected readonly copy = computed(() => (localeSignal(), {
    eyebrow: t('spotNoticesEyebrow'),
    heading: t('spotNoticesHeading'),
  }));

  /** Sorted, with the badge written from the publish date in the language of the page. */
  protected readonly shown = computed(() => {
    const locale = localeSignal();
    const read = this.read();
    return sortNotices(this.items()).map((item) => ({
      ...item,
      badge: item.badge || formatSpotlightDate(item.date, locale),
      unread: !!item.unread && !read.has(item.id),
    }));
  });

  protected open(item: SpotlightItem): void {
    this.read.update((set) => new Set(set).add(item.id));
    this.ctaClicked.emit(item);
  }
}
