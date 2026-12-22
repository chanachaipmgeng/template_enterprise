import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterFieldsComponent } from '../filter-fields';
import { FilterFrameComponent } from '../filter-frame';
import { flattenFields, type FilterSection, type FilterValues } from '../filter-model';
import { filterState } from '../filter-state';

/**
 * Sidebar whose fields are grouped under headings, with a footer that stays in view: "save as" and apply.
 * The header has a discard button instead of a close icon; it clears the draft.
 */
@Component({
  selector: 'app-filter-panel-grouped',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterFrameComponent, FilterFieldsComponent],
  template: `
    <app-filter-frame [title]="title() || copy().title" [count]="state.count()" [showClose]="false">
      <button frameTools type="button" class="e-btn e-small e-flat ui-press" (click)="onDiscard()">{{ copy().discard }}</button>
      @for (group of groups(); track group.id) {
        <section class="fpg" [attr.aria-labelledby]="'fpg-' + group.id">
          <h3 class="fpg-h" [id]="'fpg-' + group.id">{{ group.label }}</h3>
          <app-filter-fields [fields]="group.fields" [values]="state.values()" (fieldChange)="state.set($event.id, $event.value)" />
        </section>
      }
      <ng-container frameFoot>
        <button type="button" class="e-btn e-outline ui-press" (click)="saved.emit(state.values())">{{ saveLabel() }}</button>
        <button type="button" class="e-btn e-primary ui-press" (click)="applied.emit(state.values())">{{ applyLabel() || copy().apply }}</button>
      </ng-container>
    </app-filter-frame>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .fpg { display: grid; gap: var(--space-2); padding-block: var(--space-2); }
    .fpg + .fpg { border-top: 1px solid var(--border-glass); }
    .fpg-h { margin: 0; color: var(--muted); font-size: var(--text-xs); font-weight: 700; letter-spacing: var(--tracking-label); text-transform: uppercase; }
  `,
})
export class FilterPanelGroupedComponent {
  readonly groups = input.required<readonly FilterSection[]>();
  readonly value = input<FilterValues>();
  readonly title = input('');
  readonly saveLabel = input('บันทึกเป็น');
  readonly applyLabel = input('');

  readonly applied = output<FilterValues>();
  readonly saved = output<FilterValues>();
  readonly discarded = output<void>();

  protected readonly state = filterState(() => flattenFields(this.groups()), () => this.value());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('filterTitle'), apply: t('filterApply'), discard: t('filterDiscard') };
  });

  protected onDiscard(): void {
    this.state.clear();
    this.discarded.emit();
  }
}
