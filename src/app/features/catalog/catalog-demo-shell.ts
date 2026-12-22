import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AppearanceService } from '../../core/appearance';
import { copyText } from '../../core/clipboard';
import { ThemeService } from '../../core/theme.service';
import { SfSurfaceMotionDirective } from '../../shared/motion/sf-surface-motion';
import { SfBadgeComponent, SfBadgeTone } from '../../shared/sf/sf-badge/sf-badge';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfButtonGroupComponent, SfButtonGroupValue } from '../../shared/sf/sf-button-group/sf-button-group';
import { SfCheckboxComponent } from '../../shared/sf/sf-checkbox/sf-checkbox';
import { SfChip, SfChipsComponent } from '../../shared/sf/sf-chips/sf-chips';
import { SfDropdownComponent } from '../../shared/sf/sf-dropdown/sf-dropdown';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { CatalogDemoContext } from '../../shared/sf/catalog-demo/catalog-demo.context';
import {
  type CatalogStatus,
  catalogGroupLabel,
} from './sf-catalog.registry';

const STATUS_LABEL: Record<CatalogStatus, string> = {
  wrapped: 'Wrapped',
  partial: 'Partial',
  missing: 'Missing',
};

const STATUS_TONE: Record<CatalogStatus, SfBadgeTone> = {
  wrapped: 'success',
  partial: 'warning',
  missing: 'secondary',
};

@Component({
  selector: 'app-catalog-demo-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SfSurfaceMotionDirective,
    SfBadgeComponent,
    SfButtonComponent,
    SfButtonGroupComponent,
    SfCheckboxComponent,
    SfChipsComponent,
    SfDropdownComponent,
    PageHeadComponent,
  ],
  template: `
    @if (entry(); as item) {
      <article class="cat-frame">
        <div class="cat-head">
        <app-page-head [title]="item.label" [description]="groupLabel()" breadcrumb="Syncfusion">
          <app-sf-button-group
            aria-label="พรีวิวธีม"
            [items]="themeItems"
            [value]="theme.theme()"
            (valueChange)="onTheme($event)"
          />
          <app-sf-button
            [content]="appearance.inspectorOpen() ? 'ปิดแผงปรับแต่ง' : 'ปรับแต่งหน้าตา'"
            variant="outline"
            size="small"
            iconCss="e-icons e-settings"
            [stateMotion]="true"
            (clicked)="appearance.toggleInspector()"
          />
        </app-page-head>
        <p class="cat-frame__meta">
          <app-sf-badge [text]="statusLabel[item.status]" [tone]="statusTone[item.status]" motion="none" />
          @if (item.preview) {
            <app-sf-badge text="Preview" tone="warning" motion="none" />
          }
          <code>{{ item.pkg }}</code>
        </p>

        @if (!item.pkgVerified && item.pkgNote) {
          <p class="cat-note">{{ item.pkgNote }}</p>
        }
        @if (item.wrapper) {
          <p class="cat-path">ตัวห่อ <code>{{ item.wrapper }}</code></p>
        } @else if (item.adHoc) {
          <p class="cat-path">ใช้แบบกระจัดกระจาย <code>{{ item.adHoc }}</code></p>
        }
        </div>

        <section class="cat-stage ui-panel" appSfSurfaceMotion [attr.data-theme]="theme.theme()" aria-label="ตัวอย่างสด">
          <ng-content />
        </section>

        <div class="cat-side">
        <div class="cat-controls">
        @if (item.toggles.length) {
          <section class="cat-panel ui-panel" aria-label="ตัวเลือกฟีเจอร์">
            <h2>ฟีเจอร์ที่เปิดได้</h2>
            <p class="fine">
              @if (hasOptionToggles()) {
                สวิตช์ที่ระบุคีย์ options ถูกเขียนลงออบเจ็กต์ที่เดโมส่งให้ input <code>options</code> สวิตช์ที่ไม่มีคีย์ผูกกับ input ของตัวห่อโดยตรง
              } @else {
                สวิตช์นี้ผูกกับ input ที่ตัวห่อมีอยู่แล้ว
              }
            </p>
            <div class="cat-toggles">
              @for (toggle of item.toggles; track toggle.id) {
                @if (toggle.kind === 'select') {
                  <div class="cat-field">
                    <span [id]="'cat-toggle-' + toggle.id">{{ toggle.feature }}</span>
                    <app-sf-dropdown
                      [data]="toggle.choices"
                      [fields]="{ text: 'label', value: 'value' }"
                      [value]="ctx.pick(toggle.id)"
                      width="180px"
                      [attr.aria-labelledby]="'cat-toggle-' + toggle.id"
                      (valueChange)="ctx.set(toggle.id, $event)"
                    />
                  </div>
                } @else {
                  <app-sf-checkbox
                    [label]="toggle.feature"
                    [checked]="ctx.on(toggle.id)"
                    motion="none"
                    (checkedChange)="ctx.set(toggle.id, $event)"
                  />
                }
              }
            </div>
          </section>
        }
        </div>

        @if (planned().length) {
          <section class="cat-planned cat-panel ui-panel">
            <h2>{{ item.toggles.length ? 'ฟีเจอร์ที่ยังไม่ผูกกับตัวห่อ' : 'ฟีเจอร์ในรีจิสทรี' }}</h2>
            <app-sf-chips [chips]="plannedChips()" selection="None" motion="none" />
          </section>
        }

        <section class="cat-usage cat-panel ui-panel">
          <div class="cat-snippet__bar">
            <h2>วิธีใช้</h2>
            <app-sf-button
              [content]="copied() ? 'คัดลอกแล้ว' : 'คัดลอก'"
              variant="outline"
              size="small"
              [stateMotion]="true"
              (clicked)="copyUsage()"
            />
          </div>
          @if (copyFailed()) {
            <p class="fine">คัดลอกไม่สำเร็จ — เลือกข้อความด้านล่างแล้วคัดลอกเอง</p>
          }
          <pre class="cat-snippet"><code>{{ snippet() }}</code></pre>
        </section>
        </div>
      </article>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    /*
     * Controls stay in view while the preview scrolls (desktop fit pane; elsewhere the page flows normally).
     * Narrow pane: head, then a controls strip that sticks to the top, then the preview, then usage.
     * Wide pane: the preview takes the left column and a sticky side column holds controls and usage.
     */
    .cat-frame { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .cat-head, .cat-controls { display: flex; flex-direction: column; min-width: 0; }
    .cat-head { gap: var(--space-2-5); }
    .cat-controls { gap: var(--space-3); }
    .cat-controls:empty { display: none; }
    .cat-side { display: contents; }
    .cat-controls { order: 1; }
    .cat-stage { order: 2; }
    .cat-planned { order: 3; }
    .cat-usage { order: 4; }
    @media (min-width: 1100px) and (min-height: 560px) {
      .cat-controls {
        position: sticky;
        top: 0;
        z-index: var(--z-menu);
        max-height: calc(var(--ws-pane-h, 100dvh) * 0.4);
        overflow: hidden auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
      }
      .cat-controls .fine { display: none; }
    }
    @container (min-width: 900px) {
      .cat-frame { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 340px); align-items: start; }
      .cat-head { grid-column: 1 / -1; }
      .cat-stage { grid-column: 1; grid-row: 2; }
      .cat-side { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; grid-column: 2; grid-row: 2; }
      .cat-controls { order: 0; }
      .cat-planned, .cat-usage { order: 0; }
      .cat-controls .fine { display: block; }
    }
    @media (min-width: 1100px) and (min-height: 560px) {
      @container (min-width: 900px) {
        .cat-side {
          position: sticky;
          top: 0;
          max-height: calc(var(--ws-pane-h, 100dvh) - var(--space-3));
          overflow: hidden auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
        }
        .cat-controls { position: static; max-height: none; overflow: visible; }
      }
    }
    h2 { margin: 0; font-size: var(--text-md); }
    .cat-frame__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: 0; }
    .cat-frame__meta code, .cat-path code, .cat-note code { font-size: var(--text-sm); }
    .cat-note, .cat-path { margin: 0; font-size: var(--text-sm); color: var(--muted); }
    .cat-stage { min-height: 160px; overflow: auto; }
    .cat-stage[data-theme='light'] { box-shadow: var(--shadow-card), inset 0 0 0 1px color-mix(in srgb, var(--amber) 35%, transparent); }
    .cat-panel { display: flex; flex-direction: column; gap: var(--space-2-5); }
    .cat-toggles { display: flex; flex-wrap: wrap; gap: var(--space-2-5) var(--space-3-5); }
    .cat-field { display: inline-flex; flex-direction: column; align-items: flex-start; gap: var(--space-1); font-size: var(--text-sm); color: var(--ink); }
    .cat-snippet__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .cat-snippet {
      margin: 0; padding: var(--space-3); overflow: auto; border-radius: var(--radius-md);
      background: var(--surface-track); color: var(--ink); font-size: var(--text-sm); line-height: var(--leading-snug);
    }
  `,
})
export class CatalogDemoShell {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly theme = inject(ThemeService);
  protected readonly appearance = inject(AppearanceService);
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly statusTone = STATUS_TONE;
  protected readonly themeItems = [
    { value: 'light', text: 'สว่าง' },
    { value: 'dark', text: 'มืด' },
  ];
  protected readonly copied = signal(false);
  protected readonly copyFailed = signal(false);

  protected readonly entry = this.ctx.entry;
  protected readonly groupLabel = computed(() => {
    const group = this.entry()?.group;
    return group ? catalogGroupLabel(group) : '';
  });
  protected readonly planned = computed(() => {
    const item = this.entry();
    if (!item) return [];
    const bound = new Set(item.toggles.map((toggle) => toggle.feature));
    return item.features.filter((feature) => !bound.has(feature));
  });
  protected readonly hasOptionToggles = computed(() => this.entry()?.toggles.some((toggle) => Boolean(toggle.option)) ?? false);
  protected readonly snippet = computed(() => {
    const item = this.entry();
    if (!item) return '';
    const options = this.ctx.options();
    const keys = Object.keys(options);
    if (!keys.length) return item.usage;
    return `${item.usage}\n\n// options ตอนนี้\n${JSON.stringify(options, null, 2)}`;
  });

  private copyTimer = 0;

  protected onTheme(value: SfButtonGroupValue): void {
    if (value === 'light' || value === 'dark') this.theme.applyTheme(value);
  }

  protected plannedChips(): SfChip[] {
    return this.planned().map((feature) => ({ value: feature, text: feature }));
  }

  protected async copyUsage(): Promise<void> {
    this.copyFailed.set(false);
    if (await copyText(this.snippet())) {
      this.copied.set(true);
      window.clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => this.copied.set(false), 1600);
    } else {
      this.copied.set(false);
      this.copyFailed.set(true);
    }
  }
}
