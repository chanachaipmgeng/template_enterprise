import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { t } from '../../core/i18n';
import { PreferencesService } from '../../core/preferences';
import { SessionService } from '../../core/session';
import { SHELL_TEMPLATES, ThemeService } from '../../core/theme.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfSwitchComponent } from '../../shared/sf/sf-switch/sf-switch';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';
import { FlashMessagesComponent } from '../../shared/ui/flash-messages/flash-messages';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    SectionCardComponent,
    SfButtonComponent,
    SfSwitchComponent,
    FlashMessagesComponent,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head
          [title]="title"
          [description]="lead"
          [crumbs]="[{ label: 'พื้นที่ทำงาน', route: '/home' }, { label: 'ตั้งค่า' }]"
        />
      </div>
      <div notices>
        <app-flash-messages message="ค่าที่เปลี่ยนในหน้านี้ถูกเก็บในเบราว์เซอร์ของเครื่องนี้" tone="info" />
      </div>
      <div main class="settings-grid">
        <app-section-card title="โปรไฟล์" subtitle="บัญชีเดโมของเทมเพลต" glowTone="primary">
          <dl class="meta">
            <div><dt>ชื่อ</dt><dd>{{ session.user()?.name }}</dd></div>
            <div><dt>บทบาท</dt><dd>{{ roleLabel() }}</dd></div>
          </dl>
        </app-section-card>

        <app-section-card title="ธีม" subtitle="โหมดสว่าง มืด และชุดสี" glowTone="primary">
          <div class="row">
            <app-sf-button
              [content]="theme.isDark() ? 'ใช้โหมดสว่าง' : 'ใช้โหมดมืด'"
              variant="outline"
              [stateMotion]="true"
              (clicked)="theme.toggleTheme()"
            />
          </div>
          <div class="row wrap">
            @for (item of templates; track item.id) {
              <app-sf-button
                [content]="item.label"
                [variant]="theme.template() === item.id ? 'primary' : 'outline'"
                [stateMotion]="true"
                (clicked)="theme.applyTemplate(item.id)"
              />
            }
          </div>
        </app-section-card>

        <app-section-card title="ความหนาแน่น" subtitle="ระยะห่างของหน้าจอ" glowTone="primary">
          <div class="row">
            <app-sf-button
              content="สบายตา"
              [variant]="prefs.density() === 'comfortable' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setDensity('comfortable')"
            />
            <app-sf-button
              content="กะทัดรัด"
              [variant]="prefs.density() === 'compact' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setDensity('compact')"
            />
          </div>
        </app-section-card>

        <app-section-card title="การแจ้งเตือน" subtitle="โทสต์เมื่อบันทึกหรือเกิดข้อผิดพลาด" glowTone="primary">
          <div class="switch-row">
            <span id="settings-notices-label">แสดงการแจ้งเตือน</span>
            <app-sf-switch
              [checked]="prefs.noticesEnabled()"
              ariaLabel="แสดงการแจ้งเตือน"
              (checkedChange)="prefs.setNoticesEnabled($event)"
            />
          </div>
        </app-section-card>
      </div>
    </app-page-workspace>
  `,
  styles: `
    .settings-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4, 16px); }
    .meta { display: grid; gap: 10px; margin: 0; }
    .meta dt { font-size: 12px; color: var(--muted); }
    .meta dd { margin: 2px 0 0; }
    .row { display: flex; gap: 8px; margin-top: 8px; }
    .wrap { flex-wrap: wrap; }
    .switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    @media (max-width: 900px) {
      .settings-grid { grid-template-columns: 1fr; }
    }
  `,
})
export class SettingsPage {
  protected readonly theme = inject(ThemeService);
  protected readonly prefs = inject(PreferencesService);
  protected readonly session = inject(SessionService);
  protected readonly templates = SHELL_TEMPLATES;
  protected readonly title = t('settingsTitle');
  protected readonly lead = t('settingsLead');

  protected roleLabel(): string {
    const role = this.session.role();
    if (role === 'admin') return 'ผู้ดูแล';
    if (role === 'lead') return 'หัวหน้าทีม';
    if (role === 'member') return 'สมาชิก';
    return '—';
  }
}
