import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, type Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { CatalogDemoContext } from '../../shared/sf/catalog-demo/catalog-demo.context';
import { type CatalogDemoResolved } from './catalog-demo.resolver';
import { CatalogDemoShell } from './catalog-demo-shell';
import { catalogEntryById } from './sf-catalog.registry';

@Component({
  selector: 'app-catalog-demo-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogDemoContext],
  imports: [CatalogDemoShell, NgComponentOutlet, RouterLink, PageHeadComponent],
  template: `
    @if (ctx.entry()) {
      <app-catalog-demo-shell>
        @if (demoType(); as component) {
          <ng-container [ngComponentOutlet]="component" />
        } @else if (loadError()) {
          <p class="cat-demo-note">{{ loadError() }}</p>
        } @else {
          <p class="cat-demo-note">กำลังโหลดเดโม…</p>
        }
      </app-catalog-demo-shell>
    } @else {
      <section class="cat-unknown">
        <app-page-head title="ไม่พบรายการนี้" description="รหัสนี้ไม่มีในรีจิสทรีของแคตตาล็อก" breadcrumb="Syncfusion" />
        <a routerLink="/catalog">กลับไปภาพรวม</a>
      </section>
    }
  `,
  styles: `
    .cat-demo-note { margin: 0; color: var(--muted); }
    .cat-unknown { display: flex; flex-direction: column; gap: var(--space-2); }
    .cat-unknown a { color: var(--primary-bright); }
  `,
})
export class CatalogDemoHost {
  protected readonly ctx = inject(CatalogDemoContext);
  private readonly route = inject(ActivatedRoute);
  protected readonly demoType = signal<Type<unknown> | null>(null);
  protected readonly loadError = signal('');

  constructor() {
    this.route.data.pipe(takeUntilDestroyed()).subscribe((data) => {
      const id = this.route.snapshot.paramMap.get('id') ?? '';
      const entry = catalogEntryById(id);
      const resolved = data['demo'] as CatalogDemoResolved | undefined;
      if (!entry) {
        this.ctx.clear();
        this.demoType.set(null);
        this.loadError.set('');
        return;
      }
      if (this.ctx.entry()?.id !== entry.id) this.ctx.bind(entry);
      this.loadError.set(resolved?.error ?? '');
      this.demoType.set(resolved?.component ?? null);
    });
  }
}
