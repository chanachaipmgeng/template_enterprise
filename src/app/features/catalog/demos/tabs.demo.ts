import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfTabsComponent } from '../../../shared/sf/sf-tabs/sf-tabs';

@Component({
  selector: 'app-catalog-tabs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTabsComponent],
  template: `
    <app-sf-tabs [tabs]="tabs" [selected]="index()" motion="none" (selectedChange)="index.set($event)" />
    <p class="fine">แท็บที่เลือก: {{ tabs[index()] }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class TabsCatalogDemo {
  protected readonly tabs = ['ร่าง', 'ตรวจทาน', 'เสร็จ'];
  protected readonly index = signal(0);
}
