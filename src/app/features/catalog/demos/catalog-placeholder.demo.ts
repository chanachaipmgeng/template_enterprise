import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../shared/sf/catalog-demo/catalog-demo.context';

@Component({
  selector: 'app-catalog-placeholder-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ph">
      <p class="ph-kicker">{{ kicker() }}</p>
      <h2>ยังไม่มีเดโมสด</h2>
      <p>
        @if (entry()?.status === 'partial') {
          รายการนี้ใช้ Syncfusion อยู่แล้ว แต่ยังไม่มีตัวห่อที่ใช้ซ้ำใน shared/sf
        } @else {
          รายการนี้ยังไม่มีตัวห่อใน shared/sf เมนูและกรอบเดโมมาจากรีจิสทรีอย่างเดียว
        }
      </p>
      @if (entry()?.preview) {
        <p>เมื่อสร้างตัวห่อ ต้องอยู่หลังแฟล็ก <code>SF_PREVIEW_ENABLED</code></p>
      }
    </div>
  `,
  styles: `
    .ph { display: flex; flex-direction: column; gap: var(--space-1-5); max-width: 62ch; }
    .ph-kicker { margin: 0; font-size: var(--text-sm); font-weight: 700; letter-spacing: var(--tracking-label); text-transform: uppercase; color: var(--amber); }
    h2 { margin: 0; font-size: var(--text-lg); }
    p { margin: 0; color: var(--muted); }
  `,
})
export class CatalogPlaceholderDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly entry = this.ctx.entry;
  protected readonly kicker = computed(() => {
    const status = this.entry()?.status;
    if (status === 'partial') return 'Partial';
    if (this.entry()?.preview) return 'Preview';
    return 'Missing';
  });
}
