import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SfNumberComponent, SfNumberOptions } from '../../../shared/sf/sf-number/sf-number';
import { CatalogDemoContext } from '../catalog-demo.context';

@Component({
  selector: 'app-catalog-number-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfNumberComponent],
  template: `
    <div class="field">
      <app-sf-number [value]="value()" [options]="options()" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">ค่า: {{ value() }}</p>
  `,
  styles: `
    .field { max-width: 240px; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class NumberCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly value = signal(1280);
  protected readonly options = computed(() => this.ctx.options() as SfNumberOptions);
}
