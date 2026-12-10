import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SidebarModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfSidebarComponent } from './sf-sidebar';

@Component({
  selector: 'app-sf-sidebar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSidebarComponent],
  template: `
    <div id="sf-sidebar-demo" class="frame">
      <app-sf-sidebar
        target="#sf-sidebar-demo"
        type="Push"
        width="200px"
        height="100%"
        [isOpen]="open()"
        motion="none"
        [options]="options()"
        (isOpenChange)="open.set($event)"
      >
        <nav class="nav">
          <p>รายการ</p>
          <p>รายงาน</p>
          <p>ตั้งค่า</p>
        </nav>
      </app-sf-sidebar>
      <div class="main">
        <button type="button" class="e-btn e-small" (click)="open.set(!open())">{{ open() ? 'ปิดแถบ' : 'เปิดแถบ' }}</button>
        <p>เนื้อหาหลักของตัวอย่าง</p>
      </div>
    </div>
  `,
  styles: `
    .frame {
      position: relative;
      display: flex;
      height: 240px;
      overflow: hidden;
      border: 1px solid var(--border-glass);
      border-radius: 12px;
    }
    .nav { display: flex; flex-direction: column; gap: 8px; margin: 0; }
    .nav p { margin: 0; }
    .main { flex: 1; padding: 12px; }
  `,
})
export class SfSidebarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly open = signal(true);
  protected readonly options = computed(() => this.ctx.options() as Partial<SidebarModel>);
}
