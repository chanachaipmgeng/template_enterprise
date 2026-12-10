import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TabModule } from '@syncfusion/ej2-angular-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

@Component({
  selector: 'app-sf-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TabModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="slide-in" [refreshKey]="selected()">
    <ejs-tab [selectedItem]="selected()" (selected)="selectedChange.emit($event.selectedIndex)">
      <e-tabitems>
        @for (tab of tabs(); track tab) {
          <e-tabitem [header]="{ text: tab }">
            <ng-template #content></ng-template>
          </e-tabitem>
        }
      </e-tabitems>
    </ejs-tab>
    </app-motion-wrapper>
  `,
})
export class SfTabsComponent {
  readonly tabs = input<readonly string[]>([]);
  readonly selected = input(0);
  readonly selectedChange = output<number>();
  readonly motion = input<MotionInput>(undefined);
}
