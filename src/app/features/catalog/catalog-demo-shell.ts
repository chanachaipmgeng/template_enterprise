import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ThemeService } from '../../core/theme.service';
import { SfSurfaceMotionDirective } from '../../shared/motion/sf-surface-motion';
import { SfBadgeComponent, SfBadgeTone } from '../../shared/sf/sf-badge/sf-badge';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfButtonGroupComponent, SfButtonGroupValue } from '../../shared/sf/sf-button-group/sf-button-group';
import { SfCheckboxComponent } from '../../shared/sf/sf-checkbox/sf-checkbox';
import { SfChip, SfChipsComponent } from '../../shared/sf/sf-chips/sf-chips';
import { SfDropdownComponent } from '../../shared/sf/sf-dropdown/sf-dropdown';
import { CatalogDemoContext } from './catalog-demo.context';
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
  ],
  template: `
    @if (entry(); as item) {
      <article class="cat-frame">
        <header class="cat-frame__head">
          <div>
            <p class="cat-frame__group">{{ groupLabel() }}</p>
            <h1>{{ item.label }}</h1>
            <p class="cat-frame__meta">
              <app-sf-badge [text]="statusLabel[item.status]" [tone]="statusTone[item.status]" motion="none" />
              @if (item.preview) {
                <app-sf-badge text="Preview" tone="warning" motion="none" />
              }
              <code>{{ item.pkg }}</code>
            </p>
          </div>
          <app-sf-button-group
            aria-label="พรีวิวธีม"
            [items]="themeItems"
            [value]="theme.theme()"
            (valueChange)="onTheme($event)"
          />
        </header>

        @if (!item.pkgVerified && item.pkgNote) {
          <p class="cat-note">{{ item.pkgNote }}</p>
        }
        @if (item.wrapper) {
          <p class="cat-path">ตัวห่อ <code>{{ item.wrapper }}</code></p>
        } @else if (item.adHoc) {
          <p class="cat-path">ใช้แบบกระจัดกระจาย <code>{{ item.adHoc }}</code></p>
        }

        <section class="cat-stage" appSfSurfaceMotion [attr.data-theme]="theme.theme()" aria-label="ตัวอย่างสด">
          <ng-content />
        </section>

        @if (item.toggles.length) {
          <section class="cat-panel" aria-label="ตัวเลือกฟีเจอร์">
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

        @if (planned().length) {
          <section class="cat-panel">
            <h2>{{ item.toggles.length ? 'ฟีเจอร์ที่ยังไม่ผูกกับตัวห่อ' : 'ฟีเจอร์ในรีจิสทรี' }}</h2>
            <app-sf-chips [chips]="plannedChips()" selection="None" motion="none" />
          </section>
        }

        <section class="cat-panel">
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
      </article>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cat-frame { display: flex; flex-direction: column; gap: var(--space-3-5); min-width: 0; }
    .cat-frame__head { display: flex; justify-content: space-between; gap: var(--space-4); align-items: flex-start; }
    .cat-frame__group { margin: 0 0 var(--space-1); font-size: var(--text-sm); letter-spacing: 0.04em; text-transform: uppercase; color: var(--muted); }
    h1 { margin: 0; font-size: var(--text-2xl); line-height: 1.15; }
    h2 { margin: 0; font-size: var(--text-md); }
    .cat-frame__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: var(--space-2) 0 0; }
    .cat-frame__meta code, .cat-path code, .cat-note code { font-size: var(--text-sm); }
    .cat-status, .cat-preview {
      display: inline-flex; align-items: center; border-radius: var(--radius-pill);
      padding: var(--space-0-5) var(--space-2); font-size: var(--text-xs); font-weight: 700; letter-spacing: 0.02em;
    }
    .cat-status[data-status='wrapped'] { color: var(--good); background: color-mix(in srgb, var(--good) 16%, transparent); }
    .cat-status[data-status='partial'] { color: var(--amber); background: color-mix(in srgb, var(--amber) 16%, transparent); }
    .cat-status[data-status='missing'] { color: var(--muted); background: var(--surface-track); }
    .cat-preview { color: #1a1400; background: #ffe14a; }
    .cat-theme { display: inline-flex; padding: var(--space-1); border-radius: var(--radius-pill); border: 1px solid var(--border-glass); background: var(--surface-track); }
    .cat-theme button {
      border: 0; background: transparent; color: var(--muted); font: inherit; font-size: var(--text-sm); font-weight: 700;
      padding: var(--space-1-5) var(--space-3); border-radius: var(--radius-pill); cursor: pointer;
    }
    .cat-theme button.is-active { background: var(--primary); color: var(--on-primary); }
    .cat-note, .cat-path { margin: 0; font-size: var(--text-sm); color: var(--muted); }
    .cat-stage {
      min-height: 160px; padding: var(--space-4); border-radius: var(--radius-card);
      border: 1px solid var(--border-glass); background: color-mix(in srgb, var(--surface) 88%, transparent);
      box-shadow: var(--shadow-card); overflow: auto;
    }
    .cat-stage[data-theme='light'] { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--amber) 35%, transparent); }
    .cat-panel {
      display: flex; flex-direction: column; gap: var(--space-2-5); padding: var(--space-3-5);
      border-radius: var(--radius-card); border: 1px solid var(--border-glass); background: var(--surface-glass);
    }
    .cat-toggles { display: flex; flex-wrap: wrap; gap: var(--space-2-5) var(--space-3-5); }
    .cat-check, .cat-field { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--ink); }
    .cat-field { flex-direction: column; align-items: flex-start; gap: var(--space-1); }
    .cat-field select, .cat-check input { accent-color: var(--primary); }
    .cat-field select {
      min-width: 140px; font: inherit; color: var(--ink); background: var(--surface);
      border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: var(--space-1-5) var(--space-2);
    }
    .cat-chips { display: flex; flex-wrap: wrap; gap: var(--space-1-5); margin: 0; padding: 0; list-style: none; }
    .cat-chips li {
      padding: var(--space-1) var(--space-2); border-radius: var(--radius-pill); font-size: var(--text-sm); color: var(--muted);
      border: 1px solid var(--border-glass); background: var(--surface-track);
    }
    .cat-snippet__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .cat-snippet {
      margin: 0; padding: var(--space-3); overflow: auto; border-radius: var(--radius-md);
      background: var(--paper); color: var(--ink); font-size: var(--text-sm); line-height: 1.5;
    }
    @media (max-width: 720px) {
      .cat-frame__head { flex-direction: column; }
      h1 { font-size: 22px; }
    }
  `,
})
export class CatalogDemoShell {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly theme = inject(ThemeService);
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
    try {
      await navigator.clipboard.writeText(this.snippet());
      this.copied.set(true);
      window.clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => this.copied.set(false), 1600);
    } catch {
      this.copied.set(false);
      this.copyFailed.set(true);
    }
  }
}
