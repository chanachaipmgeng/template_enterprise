import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MotionWrapperComponent } from '../../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import { SfDropdownTreeComponent } from '../../../shared/sf/sf-dropdown-tree/sf-dropdown-tree';
import { SfTextboxComponent } from '../../../shared/sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../../shared/ui';
import type { OrgUnitNode } from '../org-chart.model';

export interface OrgChartToolsCopy {
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  reset: string;
  filterPosition: string;
  filterUnit: string;
  filterAll: string;
}

/** Search and unit/position filters for the org-chart recipe. */
@Component({
  selector: 'app-org-chart-tools',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MotionWrapperComponent,
    FormFieldComponent,
    SfTextboxComponent,
    SfButtonComponent,
    SfDropdownComponent,
    SfDropdownTreeComponent,
  ],
  template: `
    <app-motion-wrapper class="oc-tools-wrap" variant="scale-glass" [borderBeam]="true" [delay]="80">
      <div class="oc-tools ui-glass-card">
        <form class="oc-search" (submit)="submitted.emit($event)">
          <app-form-field controlId="oc-search" [label]="copy().searchLabel">
            <app-sf-textbox
              [value]="draftQuery()"
              [placeholder]="copy().searchPlaceholder"
              prependIcon="e-icons e-search"
              [showClearButton]="true"
              [options]="{ htmlAttributes: { id: 'oc-search', 'aria-label': copy().searchLabel } }"
              (valueChange)="draftQueryChange.emit($event)"
            />
          </app-form-field>
          <div class="oc-search__btns">
            <app-sf-button [content]="copy().search" iconCss="e-icons e-search" variant="primary" (clicked)="searched.emit()" />
            <app-sf-button [content]="copy().reset" (clicked)="resetRequested.emit()" />
          </div>
        </form>

        <div class="oc-filters">
          <app-form-field controlId="oc-position" [label]="copy().filterPosition">
            <app-sf-dropdown
              [data]="positionData()"
              [value]="position()"
              [placeholder]="copy().filterAll"
              [showClearButton]="true"
              [attr.aria-label]="copy().filterPosition"
              (valueChange)="positionChange.emit($event)"
            />
          </app-form-field>
          <app-form-field controlId="oc-unit" [label]="copy().filterUnit">
            <app-sf-dropdown-tree
              [data]="unitTree()"
              [fields]="unitFields"
              [value]="unitValue()"
              [placeholder]="copy().filterAll"
              [allowFiltering]="true"
              [showClearButton]="true"
              [treeSettings]="treeSettings"
              [attr.aria-label]="copy().filterUnit"
              (valueChange)="unitChange.emit($event)"
            />
          </app-form-field>
        </div>

        <p class="oc-status" role="status" aria-live="polite">{{ status() }}</p>
      </div>
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class OrgChartToolsComponent {
  readonly copy = input.required<OrgChartToolsCopy>();
  readonly draftQuery = input('');
  readonly position = input('');
  readonly positionData = input<readonly { id: string; text: string }[]>([]);
  readonly unitTree = input<readonly OrgUnitNode[]>([]);
  readonly unitValue = input<readonly string[]>([]);
  readonly status = input('');

  readonly draftQueryChange = output<string>();
  readonly submitted = output<Event>();
  readonly searched = output<void>();
  readonly resetRequested = output<void>();
  readonly positionChange = output<string>();
  readonly unitChange = output<string[]>();

  protected readonly unitFields = { text: 'text', value: 'id', child: 'children' };
  protected readonly treeSettings = { expandOn: 'Click' as const, autoCheck: false, loadOnDemand: false };
}
