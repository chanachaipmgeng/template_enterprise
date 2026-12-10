import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SfSplitterComponent } from '../../../shared/sf/sf-splitter/sf-splitter';
import { CatalogDemoContext } from '../catalog-demo.context';

@Component({
  selector: 'app-catalog-splitter-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSplitterComponent],
  template: `
    <app-sf-splitter height="280px" [orientation]="orientation()" motion="none">
      <div master>
        <strong>รายการ</strong>
        <p>แผงแรกของตัวแบ่งสองช่อง</p>
      </div>
      <div detail>
        <strong>รายละเอียด</strong>
        <p>ลากเส้นแบ่งเพื่อปรับขนาด</p>
      </div>
    </app-sf-splitter>
  `,
})
export class SplitterCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly orientation = computed((): 'Horizontal' | 'Vertical' =>
    this.ctx.pick('orientation') === 'Vertical' ? 'Vertical' : 'Horizontal',
  );
}
