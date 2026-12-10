import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import { SidebarComponent, SidebarModule } from '@syncfusion/ej2-angular-navigations';
import { SidebarModel, SidebarPosition, SidebarType } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

const BOUND = [
  'type',
  'position',
  'dockSize',
  'enableDock',
  'mediaQuery',
  'showBackdrop',
  'isOpen',
  'closeOnDocumentClick',
  'width',
  'height',
  'target',
  'animate',
] as const;

@Component({
  selector: 'app-sf-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SidebarModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-sidebar
        [type]="bound().type"
        [position]="bound().position"
        [dockSize]="bound().dockSize"
        [enableDock]="bound().enableDock"
        [mediaQuery]="bound().mediaQuery"
        [showBackdrop]="bound().showBackdrop"
        [isOpen]="bound().isOpen"
        [closeOnDocumentClick]="bound().closeOnDocumentClick"
        [width]="bound().width"
        [height]="bound().height"
        [target]="bound().target"
        [animate]="bound().animate"
        (isOpenChange)="onOpen($event)"
      >
        <ng-content />
      </ejs-sidebar>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class SfSidebarComponent {
  readonly type = input<SidebarType>('Over');
  readonly position = input<SidebarPosition>('Left');
  readonly dockSize = input<string | number>('auto');
  readonly enableDock = input(false);
  readonly mediaQuery = input<string>('');
  readonly showBackdrop = input(false);
  readonly isOpen = model(false);
  readonly closeOnDocumentClick = input(false);
  readonly width = input('280px');
  readonly height = input('100%');
  readonly target = input<string | HTMLElement>('');
  readonly animate = input(true);
  /** The sidebar measures its target, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<SidebarModel>>({});

  private readonly host = viewChild(SidebarComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    const mediaQuery = sfOption(options, 'mediaQuery', this.mediaQuery());
    const target = sfOption(options, 'target', this.target());
    return {
      type: sfOption(options, 'type', this.type()),
      position: sfOption(options, 'position', this.position()),
      dockSize: sfOption(options, 'dockSize', this.dockSize()),
      enableDock: sfOption(options, 'enableDock', this.enableDock()),
      mediaQuery: mediaQuery || undefined,
      showBackdrop: sfOption(options, 'showBackdrop', this.showBackdrop()),
      isOpen: sfOption(options, 'isOpen', this.isOpen()),
      closeOnDocumentClick: sfOption(options, 'closeOnDocumentClick', this.closeOnDocumentClick()),
      width: sfOption(options, 'width', this.width()),
      height: sfOption(options, 'height', this.height()),
      target: target || undefined,
      animate: sfOption(options, 'animate', this.animate()),
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onOpen(value: boolean | { value?: boolean } | null): void {
    const next = typeof value === 'boolean' ? value : Boolean(value?.value);
    if (this.isOpen() !== next) this.isOpen.set(next);
  }
}
