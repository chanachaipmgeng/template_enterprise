import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TooltipModule } from '@syncfusion/ej2-angular-popups';

export type SfTooltipPosition = 'TopCenter' | 'BottomCenter' | 'LeftCenter' | 'RightCenter';

@Component({
  selector: 'app-sf-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TooltipModule],
  host: {
    '[class.is-stretch]': 'stretch()',
    '[class.is-fill]': 'fill()',
  },
  template: `
    <ejs-tooltip
      [content]="content()"
      [position]="position()"
      opensOn="Hover"
      [openDelay]="180"
      cssClass="app-sf-tooltip"
      [showTipPointer]="true"
      [windowCollision]="true"
      (beforeOpen)="guard($event)"
    >
      <ng-content />
    </ejs-tooltip>
  `,
  styles: `
    :host {
      display: inline-flex;
      vertical-align: middle;
      max-width: 100%;
    }
    :host(.is-stretch),
    :host(.is-fill) {
      display: flex;
      width: 100%;
      min-width: 0;
    }
    :host(.is-fill) {
      flex: 1 1 auto;
    }
    :host(.is-stretch) ejs-tooltip,
    :host(.is-fill) ejs-tooltip {
      display: flex;
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class SfTooltipComponent {
  readonly content = input('');
  readonly position = input<SfTooltipPosition>('BottomCenter');
  readonly stretch = input(false);
  readonly fill = input(false);

  protected guard(args: { cancel?: boolean }): void {
    if (!this.content().trim()) {
      args.cancel = true;
    }
  }
}
