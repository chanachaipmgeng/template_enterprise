import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import {
  RibbonBackstageService,
  RibbonButtonService,
  RibbonCheckBoxService,
  RibbonColorPickerService,
  RibbonComboBoxService,
  RibbonComponent,
  RibbonContextualTabService,
  RibbonDropDownService,
  RibbonFileMenuService,
  RibbonGalleryService,
  RibbonGroupButtonService,
  RibbonKeyTipService,
  RibbonModule,
  RibbonSplitButtonService,
} from '@syncfusion/ej2-angular-ribbon';
import {
  BackStageMenuModel,
  FileMenuSettingsModel,
  RibbonContextualTabSettingsModel,
  RibbonModel,
  RibbonTabModel,
} from '@syncfusion/ej2-ribbon';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export type SfRibbonLayout = 'Classic' | 'Simplified';

/** Always required by Ribbon.requiredModules(), even for a button-only tab. */
export const SF_RIBBON_ITEM_PROVIDERS = [
  RibbonButtonService,
  RibbonDropDownService,
  RibbonSplitButtonService,
  RibbonCheckBoxService,
  RibbonComboBoxService,
  RibbonGroupButtonService,
];

export const SF_RIBBON_COLOR_PICKER_PROVIDERS = [RibbonColorPickerService];
export const SF_RIBBON_GALLERY_PROVIDERS = [RibbonGalleryService];
export const SF_RIBBON_BACKSTAGE_PROVIDERS = [RibbonBackstageService];
export const SF_RIBBON_FILE_MENU_PROVIDERS = [RibbonFileMenuService];
export const SF_RIBBON_CONTEXTUAL_TAB_PROVIDERS = [RibbonContextualTabService];
export const SF_RIBBON_KEYTIP_PROVIDERS = [RibbonKeyTipService];

const BOUND = [
  'tabs',
  'activeLayout',
  'contextualTabs',
  'selectedTab',
  'hideLayoutSwitcher',
  'backStageMenu',
  'fileMenu',
  'width',
] as const;

const EMPTY_BACKSTAGE: BackStageMenuModel = { visible: false, items: [] };
const EMPTY_FILE_MENU: FileMenuSettingsModel = { visible: false, menuItems: [] };

@Component({
  selector: 'app-sf-ribbon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RibbonModule, MotionWrapperComponent],
  providers: SF_RIBBON_ITEM_PROVIDERS,
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-ribbon
        [tabs]="bound().tabs"
        [activeLayout]="bound().layout"
        [contextualTabs]="bound().contextualTabs"
        [selectedTab]="bound().selectedTab"
        [hideLayoutSwitcher]="bound().hideLayoutSwitcher"
        [backStageMenu]="bound().backstage"
        [fileMenu]="bound().fileMenu"
        [width]="bound().width"
        (tabSelected)="onTab($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfRibbonComponent {
  readonly tabs = input<readonly RibbonTabModel[]>([]);
  readonly layout = input<SfRibbonLayout>('Classic');
  readonly contextualTabs = input<readonly RibbonContextualTabSettingsModel[]>([]);
  readonly selectedTab = model(0);
  readonly hideLayoutSwitcher = input(false);
  readonly backstage = input<BackStageMenuModel | null>(null);
  readonly fileMenu = input<FileMenuSettingsModel | null>(null);
  readonly width = input<string | number>('100%');
  /** The ribbon measures its tab strip, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<RibbonModel>>({});

  private readonly host = viewChild(RibbonComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    const backstage = sfOption(options, 'backStageMenu', this.backstage() ?? undefined);
    const fileMenu = sfOption(options, 'fileMenu', this.fileMenu() ?? undefined);
    return {
      tabs: options.tabs ?? [...this.tabs()],
      layout: sfOption(options, 'activeLayout', this.layout()),
      contextualTabs: options.contextualTabs ?? [...this.contextualTabs()],
      selectedTab: sfOption(options, 'selectedTab', this.selectedTab()),
      hideLayoutSwitcher: sfOption(options, 'hideLayoutSwitcher', this.hideLayoutSwitcher()),
      backstage: { ...EMPTY_BACKSTAGE, ...backstage, items: backstage?.items ?? [] },
      fileMenu: { ...EMPTY_FILE_MENU, ...fileMenu, menuItems: fileMenu?.menuItems ?? [] },
      width: sfOption(options, 'width', this.width()),
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onTab(args: { selectedIndex?: number } | null): void {
    const next = args?.selectedIndex ?? 0;
    if (this.selectedTab() !== next) this.selectedTab.set(next);
  }
}
