import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, type Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogDemoContext } from './catalog-demo.context';
import { CatalogDemoShell } from './catalog-demo-shell';
import { catalogEntryById } from './sf-catalog.registry';

@Component({
  selector: 'app-catalog-demo-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogDemoContext],
  imports: [CatalogDemoShell, NgComponentOutlet, RouterLink],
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
        <h1>ไม่พบรายการนี้</h1>
        <p>รหัสนี้ไม่มีในรีจิสทรีของแคตตาล็อก</p>
        <a routerLink="/catalog">กลับไปภาพรวม</a>
      </section>
    }
  `,
  styles: `
    .cat-demo-note { margin: 0; color: var(--muted); }
    .cat-unknown { display: flex; flex-direction: column; gap: 8px; }
    .cat-unknown h1 { margin: 0; font-size: 24px; }
    .cat-unknown a { color: var(--primary-bright); }
  `,
})
export class CatalogDemoHost {
  protected readonly ctx = inject(CatalogDemoContext);
  private readonly route = inject(ActivatedRoute);
  protected readonly demoType = signal<Type<unknown> | null>(null);
  protected readonly loadError = signal('');
  private request = 0;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const entry = catalogEntryById(params.get('id') ?? '');
      const ticket = ++this.request;
      this.demoType.set(null);
      this.loadError.set('');
      if (!entry) {
        this.ctx.clear();
        return;
      }
      this.ctx.bind(entry);
      void entry
        .demo()
        .then((component) => {
          if (ticket !== this.request) return;
          this.demoType.set(component);
        })
        .catch((error: unknown) => {
          if (ticket !== this.request) return;
          this.loadError.set(error instanceof Error ? error.message : 'โหลดเดโมไม่สำเร็จ');
        });
    });
  }
}
