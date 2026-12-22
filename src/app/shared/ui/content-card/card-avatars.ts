import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';
import { avatarStack } from './card-model';

/**
 * Overlapping avatars with a "+N" chip for the rest. The group is one image for screen readers ("5 reviewers").
 * When the card is hovered or focused the avatars fan out a little (`transform` through `ui-motion`).
 */
@Component({
  selector: 'app-card-avatars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent],
  template: `
    <span class="cv" role="img" [attr.aria-label]="label()">
      @for (name of stack().shown; track name; let i = $index) {
        <span class="cv-item ui-motion" [style.--i]="i" aria-hidden="true">
          <app-person-avatar [name]="name" [personId]="name" size="sm" />
        </span>
      }
      @if (stack().extra > 0) {
        <span class="cv-item ui-motion" [style.--i]="stack().shown.length" aria-hidden="true">
          <span class="cv-more ui-pop">+{{ stack().extra }}</span>
        </span>
      }
    </span>
  `,
  styles: `
    :host { display: inline-flex; }
    .cv { display: inline-flex; align-items: center; }
    .cv-item { display: inline-flex; border-radius: var(--radius-pill); box-shadow: 0 0 0 2px var(--card); }
    .cv-item + .cv-item { margin-inline-start: -10px; }
    .cv-more {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 22%, var(--card));
      color: var(--ink);
      font-size: var(--text-xs);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    :host-context(.cc:hover) .cv-item, :host-context(app-content-card:focus-within) .cv-item { transform: translateX(calc(var(--i, 0) * 5px)); }
  `,
})
export class CardAvatarsComponent {
  readonly names = input.required<readonly string[]>();
  /** Most avatars drawn before the "+N" chip. */
  readonly max = input(3);

  protected readonly stack = computed(() => avatarStack(this.names(), this.max()));
  protected readonly label = computed(() => {
    localeSignal();
    return t('cardReviewers').replace('{n}', String(this.names().length));
  });
}
