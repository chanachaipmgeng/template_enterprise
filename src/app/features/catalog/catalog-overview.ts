import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { catalogCounts, catalogGroupSummaries } from './sf-catalog.registry';

@Component({
  selector: 'app-catalog-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageHeadComponent],
  template: `
    <app-page-head
      title="แคตตาล็อกคอมโพเนนต์"
      description="เมนูเดียวกับ All Components สถานะทุกใบมาจากรีจิสทรี: Wrapped คือมีตัวห่อใน shared/sf, Partial คือใช้ Syncfusion แบบกระจัดกระจาย, Missing คือยังไม่มีตัวห่อ"
      breadcrumb="Syncfusion"
    />
    <header class="cat-overview__head">
      <dl class="cat-totals">
        <div class="ui-panel"><dt>ทั้งหมด</dt><dd>{{ counts.total }}</dd></div>
        <div class="ui-panel"><dt>Wrapped</dt><dd>{{ counts.wrapped }}</dd></div>
        <div class="ui-panel"><dt>Partial</dt><dd>{{ counts.partial }}</dd></div>
        <div class="ui-panel"><dt>Missing</dt><dd>{{ counts.missing }}</dd></div>
        <div class="ui-panel"><dt>Preview</dt><dd>{{ counts.preview }}</dd></div>
      </dl>
    </header>

    <div class="cat-cards">
      @for (group of groups; track group.id) {
        <a class="cat-card ui-panel ui-motion ui-lift ui-press" [routerLink]="['/catalog', group.firstId]">
          <h2>{{ group.label }}</h2>
          <p>{{ group.total }} รายการ</p>
          <p class="cat-card__stats">
            <span data-status="wrapped">{{ group.wrapped }}</span>
            <span data-status="partial">{{ group.partial }}</span>
            <span data-status="missing">{{ group.missing }}</span>
            @if (group.preview) {
              <span class="ui-tag">Preview {{ group.preview }}</span>
            }
          </p>
        </a>
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .cat-totals { display: flex; flex-wrap: wrap; gap: var(--space-3); margin: 0; }
    .cat-totals div { --panel-pad: var(--space-2-5) var(--space-3); min-width: 92px; }
    .cat-totals dt { font-size: var(--text-xs); color: var(--muted); }
    .cat-totals dd { margin: var(--space-0-5) 0 0; font-size: var(--text-xl); font-weight: 700; }
    .cat-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: var(--space-4); }
    .cat-card { display: flex; flex-direction: column; gap: var(--space-1-5); text-decoration: none; }
    .cat-card:hover { border-color: color-mix(in srgb, var(--primary) 45%, var(--border-glass)); }
    .cat-card:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .cat-card h2 { margin: 0; font-size: var(--text-lg); }
    .cat-card p { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cat-card__stats { display: flex; flex-wrap: wrap; gap: var(--space-1-5); align-items: center; }
    .cat-card__stats span[data-status] {
      font-size: var(--text-sm); font-weight: 700; padding: var(--space-0-5) var(--space-2); border-radius: var(--radius-pill); background: var(--surface-track);
    }
    .cat-card__stats span[data-status='wrapped'] { color: var(--good); }
    .cat-card__stats span[data-status='partial'] { color: var(--amber); }
    .cat-card__stats span[data-status='missing'] { color: var(--muted); }
  `,})
export class CatalogOverview {
  protected readonly counts = catalogCounts();
  protected readonly groups = catalogGroupSummaries();
}
