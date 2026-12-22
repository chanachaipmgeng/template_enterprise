import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';

/** Cell content for a person: avatar, name, and an optional second line such as an email or a role. */
@Component({
  selector: 'app-grid-person',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent],
  template: `
    <span class="gp">
      <app-person-avatar [personId]="name()" [name]="name()" [size]="size()" />
      <span class="gp-text">
        <span class="truncate gp-name" [title]="name()">{{ name() }}</span>
        @if (detail()) {
          <span class="truncate gp-detail" [title]="detail()">{{ detail() }}</span>
        }
      </span>
    </span>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gp { display: inline-flex; align-items: center; gap: var(--space-2-5); max-width: 100%; }
    .gp-text { display: grid; min-width: 0; line-height: 1.25; }
    .gp-name { color: var(--ink); font-weight: 600; }
    .gp-detail { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class GridPersonComponent {
  readonly name = input.required<string>();
  readonly detail = input('');
  readonly size = input<'xs' | 'sm' | 'md'>('sm');
}
