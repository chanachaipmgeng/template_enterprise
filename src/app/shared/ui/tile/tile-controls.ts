import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfSwitchComponent } from '../../sf/sf-switch/sf-switch';
import { SfTextboxComponent } from '../../sf/sf-textbox/sf-textbox';

/** Search box for a tile toolbar. Emits on every key, so the grid filters as the user types. */
@Component({
  selector: 'app-tile-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextboxComponent],
  template: `
    <app-sf-textbox
      prependIcon="e-icons e-search"
      [placeholder]="resolved()"
      [showClearButton]="true"
      [value]="value()"
      (valueChange)="valueChange.emit($event)"
    />
  `,
  styles: `
    :host { display: block; flex: 1 1 220px; max-width: 360px; min-width: 0; }
  `,
})
export class TileSearchComponent {
  readonly value = input('');
  /** Placeholder text. Defaults to "Search". */
  readonly placeholder = input('');
  readonly valueChange = output<string>();

  protected readonly resolved = computed(() => {
    localeSignal();
    return this.placeholder() || t('listSearch');
  });
}

/** Switch with its text beside it, for "show closed", "discounted only" and similar toggles. */
@Component({
  selector: 'app-tile-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSwitchComponent],
  template: `
    <div class="tsw">
      <app-sf-switch [checked]="checked()" [ariaLabel]="label()" (checkedChange)="checkedChange.emit($event)" />
      <span class="tsw-text">{{ label() }}</span>
    </div>
  `,
  styles: `
    :host { display: inline-flex; }
    .tsw { display: inline-flex; gap: var(--space-2); align-items: center; color: var(--ink); font-size: var(--text-sm); font-weight: 600; }
  `,
})
export class TileSwitchComponent {
  readonly checked = input(false);
  readonly label = input.required<string>();
  readonly checkedChange = output<boolean>();
}
