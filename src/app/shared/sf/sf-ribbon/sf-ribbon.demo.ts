import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { BackStageMenuModel, RibbonContextualTabSettingsModel, RibbonModel, RibbonTabModel } from '@syncfusion/ej2-ribbon';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  SF_RIBBON_BACKSTAGE_PROVIDERS,
  SF_RIBBON_CONTEXTUAL_TAB_PROVIDERS,
  SF_RIBBON_GALLERY_PROVIDERS,
  SfRibbonComponent,
} from './sf-ribbon';

const TABS: RibbonTabModel[] = [
  {
    id: 'home',
    header: 'หน้าแรก',
    groups: [
      {
        id: 'clip',
        header: 'คลิปบอร์ด',
        collections: [
          {
            items: [
              { type: 'Button', buttonSettings: { content: 'วาง', iconCss: 'e-icons e-paste' } },
              { type: 'Button', buttonSettings: { content: 'คัดลอก', iconCss: 'e-icons e-copy' } },
            ],
          },
        ],
      },
      {
        id: 'style',
        header: 'สไตล์',
        collections: [
          {
            items: [
              {
                type: 'Gallery',
                gallerySettings: {
                  itemCount: 2,
                  groups: [
                    {
                      header: 'ลักษณะ',
                      items: [
                        { content: 'เรียบ', iconCss: 'e-icons e-text' },
                        { content: 'เข้ม', iconCss: 'e-icons e-bold' },
                      ],
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'insert',
    header: 'แทรก',
    groups: [
      {
        header: 'สื่อ',
        collections: [
          {
            items: [{ type: 'Button', buttonSettings: { content: 'รูป', iconCss: 'e-icons e-image' } }],
          },
        ],
      },
    ],
  },
];

const SIMPLE_TABS: RibbonTabModel[] = [
  {
    id: 'simple-home',
    header: 'หน้าแรก',
    groups: [
      {
        id: 'simple-clip',
        header: 'คลิปบอร์ด',
        collections: [
          {
            items: [
              { type: 'Button', buttonSettings: { content: 'วาง', iconCss: 'e-icons e-paste' } },
              { type: 'Button', buttonSettings: { content: 'คัดลอก', iconCss: 'e-icons e-copy' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'simple-insert',
    header: 'แทรก',
    groups: [
      {
        id: 'simple-media',
        header: 'สื่อ',
        collections: [
          {
            items: [{ type: 'Button', buttonSettings: { content: 'รูป', iconCss: 'e-icons e-image' } }],
          },
        ],
      },
    ],
  },
];

const CONTEXTUAL: RibbonContextualTabSettingsModel[] = [
  {
    visible: true,
    tabs: [
      {
        header: 'รูปภาพ',
        groups: [
          {
            header: 'จัดวาง',
            collections: [
              {
                items: [{ type: 'Button', buttonSettings: { content: 'ครอบตัด', iconCss: 'e-icons e-crop' } }],
              },
            ],
          },
        ],
      },
    ],
  },
];

const BACKSTAGE: BackStageMenuModel = {
  visible: true,
  text: 'ไฟล์',
  items: [{ id: 'info', text: 'ข้อมูล', content: 'ตัวอย่างไฟล์ในหน่วยความจำ' }],
};

@Component({
  selector: 'app-sf-ribbon-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRibbonComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_RIBBON_GALLERY_PROVIDERS, ...SF_RIBBON_BACKSTAGE_PROVIDERS, ...SF_RIBBON_CONTEXTUAL_TAB_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="คลาสสิก">
        <app-sf-ribbon
          [tabs]="tabs"
          [contextualTabs]="contextual"
          [backstage]="backstage"
          [selectedTab]="tab()"
          layout="Classic"
          motion="none"
          [options]="options()"
          (selectedTabChange)="tab.set($event)"
        />
        <p class="fine">แท็บ: {{ tab() + 1 }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แบบย่อ">
        <app-sf-ribbon [tabs]="simpleTabs" layout="Simplified" [hideLayoutSwitcher]="true" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfRibbonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly tabs = TABS;
  protected readonly simpleTabs = SIMPLE_TABS;
  protected readonly contextual = CONTEXTUAL;
  protected readonly backstage = BACKSTAGE;
  protected readonly tab = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<RibbonModel>);
}
