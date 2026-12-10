import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catalogCounts, catalogGroupSummaries } from './sf-catalog.registry';

@Component({
  selector: 'app-catalog-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <header class="cat-overview__head">
      <p class="cat-kicker">Syncfusion</p>
      <h1>แคตตาล็อกคอมโพเนนต์</h1>
      <p>
        เมนูเดียวกับ All Components สถานะทุกใบมาจากรีจิสทรี:
        Wrapped คือมีตัวห่อใน shared/sf, Partial คือใช้ Syncfusion แบบกระจัดกระจาย, Missing คือยังไม่มีตัวห่อ
      </p>
      <dl class="cat-totals">
        <div><dt>ทั้งหมด</dt><dd>{{ counts.total }}</dd></div>
        <div><dt>Wrapped</dt><dd>{{ counts.wrapped }}</dd></div>
        <div><dt>Partial</dt><dd>{{ counts.partial }}</dd></div>
        <div><dt>Missing</dt><dd>{{ counts.missing }}</dd></div>
        <div><dt>Preview</dt><dd>{{ counts.preview }}</dd></div>
      </dl>
    </header>

    <div class="cat-cards">
      @for (group of groups; track group.id) {
        <a class="cat-card" [routerLink]="['/catalog', group.firstId]">
          <h2>{{ group.label }}</h2>
          <p>{{ group.total }} รายการ</p>
          <p class="cat-card__stats">
            <span data-status="wrapped">{{ group.wrapped }}</span>
            <span data-status="partial">{{ group.partial }}</span>
            <span data-status="missing">{{ group.missing }}</span>
            @if (group.preview) {
              <span class="cat-preview">Preview {{ group.preview }}</span>
            }
          </p>
        </a>
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
    .cat-kicker { margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary-bright); }
    h1 { margin: 4px 0 8px; font-size: 32px; }
    .cat-overview__head p { margin: 0; max-width: 68ch; color: var(--muted); }
    .cat-totals { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0 0; }
    .cat-totals div {
      min-width: 92px; padding: 10px 12px; border-radius: 14px;
      border: 1px solid var(--border-glass); background: var(--surface-glass);
    }
    .cat-totals dt { font-size: 11px; color: var(--muted); }
    .cat-totals dd { margin: 2px 0 0; font-size: 22px; font-weight: 700; }
    .cat-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
    .cat-card {
      display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 14px;
      border-radius: var(--radius-card); border: 1px solid var(--border-glass);
      background: var(--surface-glass); color: inherit; text-decoration: none; box-shadow: var(--shadow-card);
    }
    .cat-card:hover { border-color: color-mix(in srgb, var(--primary) 45%, transparent); }
    .cat-card h2 { margin: 0; font-size: 16px; }
    .cat-card p { margin: 0; color: var(--muted); font-size: 13px; }
    .cat-card__stats { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .cat-card__stats span[data-status] {
      font-size: 12px; font-weight: 700; padding: 2px 7px; border-radius: 999px; background: var(--surface-track);
    }
    .cat-card__stats span[data-status='wrapped'] { color: var(--good); }
    .cat-card__stats span[data-status='partial'] { color: var(--amber); }
    .cat-card__stats span[data-status='missing'] { color: var(--muted); }
    .cat-preview { font-size: 10px; font-weight: 800; color: #1a1400; background: #ffe14a; border-radius: 999px; padding: 2px 6px; }
  `,
})
export class CatalogOverview {
  protected readonly counts = catalogCounts();
  protected readonly groups = catalogGroupSummaries();
}
