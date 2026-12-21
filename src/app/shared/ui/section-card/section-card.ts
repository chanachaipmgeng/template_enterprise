import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MotionGlowTone, MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { BadgeTone } from '../badge';
import { StatusBadgeComponent } from '../status-badge/status-badge';

export type SectionCardVariant = 'panel' | 'nested';

@Component({
  selector: 'app-section-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusBadgeComponent, MotionWrapperComponent],
  template: `
    <app-motion-wrapper
      [config]="resolvedMotion()"
      [refreshKey]="refreshKey()"
      [glowTone]="glowTone()"
      [loading]="loading()"
      [borderBeam]="borderBeam()"
      [delay]="delay()"
    >
      <div class="e-card section-card" [attr.data-variant]="variant()">
        @if (hasHead()) {
          <div class="section-card-head">
            <div>
              @if (title()) {
                <div class="section-card-title">{{ title() }}</div>
              }
              @if (subtitle()) {
                <p class="fine">{{ subtitle() }}</p>
              }
            </div>
            <div class="section-card-actions">
              @if (badge()) {
                <app-status-badge [label]="badge()" [tone]="badgeTone()" />
              }
              <ng-content select="[actions]" />
            </div>
          </div>
        }
        <div class="section-card-body">
          <ng-content />
        </div>
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-width: 0; height: 100%; }
    .section-card-head {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      align-items: flex-start;
      padding: var(--space-4) var(--space-4) 0;
    }
    .section-card-title { font-weight: 700; font-size: var(--text-lg); }
    .section-card-actions { display: flex; gap: var(--space-2); align-items: center; }
    .section-card-body { padding: var(--space-3-5) var(--space-4) var(--space-4); }
  `,
})
export class SectionCardComponent {
  readonly title = input('');
  readonly subtitle = input('');
  readonly badge = input('');
  readonly badgeTone = input<BadgeTone>('info');
  readonly variant = input<SectionCardVariant>('panel');
  readonly showHead = input<boolean | null>(null);
  readonly motion = input<MotionInput>(undefined);
  readonly refreshKey = input<unknown>(undefined);
  readonly glowTone = input<MotionGlowTone>('none');
  readonly loading = input(false);
  readonly borderBeam = input(false);
  readonly delay = input<number | undefined>(undefined);

  protected readonly hasHead = computed(() => {
    const forced = this.showHead();
    if (forced != null) return forced;
    return !!(this.title() || this.subtitle() || this.badge());
  });

  protected readonly resolvedMotion = computed<MotionInput>(() => {
    const motion = this.motion();
    if (motion !== undefined) return motion;
    return this.variant() === 'nested' ? 'scale-glass' : 'fade-up';
  });
}
