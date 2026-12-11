import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SfBadgeComponent } from '../../sf/sf-badge/sf-badge';
import { BadgeTone, resolveBadgeTone } from '../badge';

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBadgeComponent],
  template: `<app-sf-badge [text]="displayLabel()" [tone]="resolvedTone()" [pill]="pill()" motion="none" />`,
  styles: `:host { display: inline-flex; max-width: 100%; }`,
})
export class StatusBadgeComponent {
  readonly label = input('');
  readonly tone = input<BadgeTone>('info');
  readonly pill = input(true);
  readonly value = input<string | boolean | null>(null);
  readonly toneMap = input<Record<string, BadgeTone> | null>(null);

  protected readonly resolvedTone = computed(() => {
    const mapped = this.value() != null || this.toneMap();
    return mapped ? resolveBadgeTone(this.value(), this.toneMap(), this.tone()) : this.tone();
  });

  protected readonly displayLabel = computed(() => {
    if (this.label()) return this.label();
    if (this.value() == null) return '';
    return String(this.value());
  });
}
