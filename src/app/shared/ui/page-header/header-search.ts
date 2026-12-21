import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfTextboxComponent } from '../../sf/sf-textbox/sf-textbox';

/** Search box for a header. `value` updates on every key; `searched` fires after a short pause. */
@Component({
  selector: 'app-header-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextboxComponent],
  template: `
    <app-sf-textbox
      prependIcon="e-icons e-search"
      [showClearButton]="true"
      [placeholder]="placeholder() || defaultPlaceholder()"
      [value]="value()"
      (valueChange)="onValue($event)"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class HeaderSearchComponent {
  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly value = model('');
  readonly placeholder = input('');
  /** Pause before `searched` fires, in milliseconds. */
  readonly debounce = input(250);
  readonly searched = output<string>();

  protected readonly defaultPlaceholder = computed(() => {
    localeSignal();
    return t('headerSearch');
  });

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  protected onValue(next: string): void {
    if (next === this.value()) return;
    this.value.set(next);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.searched.emit(next), this.debounce());
  }
}
