import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SfMessageComponent, SfMessageOptions } from '../../../shared/sf/sf-message/sf-message';
import { CatalogDemoContext } from '../catalog-demo.context';

@Component({
  selector: 'app-catalog-message-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMessageComponent],
  template: `<app-sf-message content="บันทึกแบบร่างแล้ว" [options]="options()" />`,
})
export class MessageCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed<SfMessageOptions>(() => ({
    ...(this.ctx.options() as SfMessageOptions),
    motion: 'none',
  }));
}
