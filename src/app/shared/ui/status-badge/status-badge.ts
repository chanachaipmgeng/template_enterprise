import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeTone, badgeToneClass, resolveBadgeTone } from '../badge';

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="cssClass()">{{ displayLabel() }}</span>`,
  styles: `
    :host { display: inline-flex; max-width: 100%; }
    span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class StatusBadgeComponent {
  readonly label = input('');
  readonly tone = input<BadgeTone>('info');
  readonly pill = input(true);
  readonly value = input<string | boolean | null>(null);
  readonly toneMap = input<Record<string, BadgeTone> | null>(null);

  protected readonly cssClass = computed(() => {
    const mapped = this.value() != null || this.toneMap();
    const tone = mapped ? resolveBadgeTone(this.value(), this.toneMap(), this.tone()) : this.tone();
    return badgeToneClass(tone, this.pill());
  });

  protected readonly displayLabel = computed(() => {
    if (this.label()) return this.label();
    if (this.value() == null) return '';
    return String(this.value());
  });
}
