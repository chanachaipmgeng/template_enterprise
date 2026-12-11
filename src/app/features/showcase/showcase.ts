import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, type Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogDemoContext } from '../catalog/catalog-demo.context';
import { type CatalogDemoResolved } from '../catalog/catalog-demo.resolver';
import { CatalogDemoShell } from '../catalog/catalog-demo-shell';
import { catalogEntryById } from '../catalog/sf-catalog.registry';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { resolveShowcaseDemo, showcaseNavItems } from './demos';

/**
 * Showcase menu = Syncfusion catalog registry (100 items).
 * Demo bodies are the same loaders used by /catalog — no duplicated mock logic.
 */
@Component({
  selector: 'app-showcase-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogDemoContext],
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    CatalogDemoShell,
    NgComponentOutlet,
  ],
  template: `
    <app-page-workspace
      asideMode="left-nav"
      asideTitle="เดโม"
      asideSubtitle="ทุกชิ้นในแคตตาล็อก"
      [asideWidth]="268"
      chromeOffset="148px"
      [navItems]="demoNav"
      [activeNavId]="demo()"
      (activeNavChange)="openDemo($event)"
    >
      <div head>
        <app-page-head
          title="ชุดคอมโพเนนต์"
          [description]="headDescription()"
          breadcrumb="พื้นที่ทำงาน"
        />
      </div>
      <div main class="kit">
        @if (ctx.entry()) {
          <app-catalog-demo-shell>
            @if (demoType(); as component) {
              <ng-container [ngComponentOutlet]="component" />
            } @else if (loadError()) {
              <p class="kit-note">{{ loadError() }}</p>
            } @else {
              <p class="kit-note">กำลังโหลดเดโม…</p>
            }
          </app-catalog-demo-shell>
        } @else {
          <p class="kit-note">ไม่พบรายการนี้ในแคตตาล็อก</p>
        }
      </div>
    </app-page-workspace>
  `,
  styles: `
    .kit { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .kit-note { margin: 0; color: var(--muted); }
  `,
})
export class ShowcasePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly ctx = inject(CatalogDemoContext);

  protected readonly demo = signal(resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo')));
  protected readonly demoNav = showcaseNavItems();
  protected readonly demoType = signal<Type<unknown> | null>(null);
  protected readonly loadError = signal('');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const raw = params.get('demo');
      const id = resolveShowcaseDemo(raw);
      this.demo.set(id);
      if (raw && raw !== id) {
        void this.router.navigate(['/showcase', id], { replaceUrl: true });
      }
    });

    this.route.data.pipe(takeUntilDestroyed()).subscribe((data) => {
      const id = resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo'));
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

  protected openDemo(id: string): void {
    if (id === this.demo()) return;
    void this.router.navigate(['/showcase', id]);
  }

  protected headDescription(): string {
    const item = this.demoNav.find((nav) => nav.id === this.demo());
    if (!item) return 'เลือกเดโมจากเมนูซ้าย';
    return `${item.label} — ${item.description}`;
  }
}
