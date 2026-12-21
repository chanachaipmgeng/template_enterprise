import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { HeaderActionsComponent } from '../header-actions';
import {
  DATE_RANGE_PRESETS,
  DateRangePreset,
  HeaderAction,
  HeaderActionEvent,
  HeaderDateRange,
  resolveRangePreset,
} from '../header-model';

/**
 * Title and export action, then start and end dates, a preset range menu and a generate button.
 * Choosing a preset fills both dates. Editing a date switches the preset to "custom".
 */
@Component({
  selector: 'app-header-date-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, SfButtonComponent, SfDatepickerComponent, SfDropdownComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <h2 class="ui-header-title">{{ title() }}</h2>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
      <div class="ui-header-row">
        <div class="ui-header-group">
          <div class="ui-header-field hdf-date">
            <app-sf-datepicker
              [value]="range().start"
              [max]="range().end"
              [placeholder]="labels().start"
              (valueChange)="setDate('start', $event)"
            />
          </div>
          <span class="hdf-to">{{ toLabel() }}</span>
          <div class="ui-header-field hdf-date">
            <app-sf-datepicker
              [value]="range().end"
              [min]="range().start"
              [placeholder]="labels().end"
              (valueChange)="setDate('end', $event)"
            />
          </div>
        </div>
        <div class="ui-header-group">
          <span class="hdf-label">{{ rangeLabel() }}</span>
          <div class="ui-header-field hdf-preset">
            <app-sf-dropdown
              [data]="presets()"
              [fields]="fields"
              [value]="preset()"
              [placeholder]="labels().range"
              (valueChange)="onPreset($event)"
            />
          </div>
          <app-sf-button
            variant="primary"
            [content]="generateLabel()"
            [iconCss]="generateIcon()"
            [disabled]="!range().start || !range().end"
            (clicked)="generate.emit(range())"
          />
        </div>
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hdf-date { flex: 0 1 11rem; }
    .hdf-preset { flex: 0 1 12rem; }
    .hdf-to, .hdf-label { color: var(--muted); font-size: var(--text-md); }
  `,
})
export class HeaderDateFiltersComponent {
  readonly title = input('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly presets = input<readonly DateRangePreset[]>(DATE_RANGE_PRESETS);
  readonly range = model<HeaderDateRange>({ start: null, end: null });
  /** Id of the selected preset. */
  readonly preset = model('custom');
  readonly toLabel = input('ถึง');
  readonly rangeLabel = input('เลือกช่วง:');
  readonly generateLabel = input('สร้างรายงาน');
  readonly generateIcon = input('e-icons e-play');
  readonly action = output<HeaderActionEvent>();
  /** Fires with the current range when the generate button is pressed. */
  readonly generate = output<HeaderDateRange>();

  protected readonly fields = { text: 'label', value: 'id' };

  protected readonly labels = computed(() => {
    localeSignal();
    return { start: t('headerStartDate'), end: t('headerEndDate'), range: t('headerRange') };
  });

  protected setDate(edge: 'start' | 'end', value: Date | null): void {
    const current = this.range();
    if (current[edge]?.getTime() === value?.getTime()) return;
    this.range.set({ ...current, [edge]: value });
    this.preset.set('custom');
  }

  protected onPreset(id: string): void {
    this.preset.set(id || 'custom');
    const next = resolveRangePreset(id);
    if (next) this.range.set(next);
  }
}