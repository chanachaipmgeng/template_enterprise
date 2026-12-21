import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SfCheckboxComponent, SfCheckboxOptions } from '../../../shared/sf/sf-checkbox/sf-checkbox';
import { CatalogDemoContext } from '../catalog-demo.context';

@Component({
  selector: 'app-catalog-checkbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCheckboxComponent],
  template: `
    <app-sf-checkbox
      label="รับทราบรายการ"
      [checked]="checked()"
      [options]="options()"
      (checkedChange)="checked.set($event)"
    />
    <p class="fine">เลือกอยู่: {{ checked() ? 'ใช่' : 'ไม่' }}</p>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class CheckboxCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly checked = signal(true);
  protected readonly options = computed(() => this.ctx.options() as SfCheckboxOptions);
}
