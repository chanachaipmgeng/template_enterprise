import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { localeSignal, t } from '../../core/i18n';
import { ShellNotice } from '../../core/shell-notice';
import { thaiNationalIdError, thaiPhoneError } from '../../core/thai-validators';
import { MotionPref, PreferencesService } from '../../core/preferences';
import { SessionService } from '../../core/session';
import { SHELL_TEMPLATES, ThemeService } from '../../core/theme.service';
import { StaggerDirective } from '../../shared/motion/stagger.directive';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfInputMaskComponent } from '../../shared/sf/sf-input-mask/sf-input-mask';
import { SfSwitchComponent } from '../../shared/sf/sf-switch/sf-switch';
import { FlashMessagesComponent } from '../../shared/ui/flash-messages/flash-messages';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    SectionCardComponent,
    SfButtonComponent,
    SfInputMaskComponent,
    SfSwitchComponent,
    FlashMessagesComponent,
    FormFieldComponent,
    StaggerDirective,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head
          [title]="copy().settingsTitle"
          [description]="copy().settingsLead"
          [crumbs]="[{ label: copy().workspace, route: '/home' }, { label: copy().settingsTitle }]"
        />
      </div>
      <div notices>
        <app-flash-messages [message]="copy().settingsSaved" tone="info" />
      </div>
      <div main class="settings-grid" appStagger>
        <app-section-card [title]="copy().profile" [subtitle]="copy().profileLead" glowTone="primary">
          <dl class="meta">
            <div><dt>{{ copy().name }}</dt><dd>{{ session.user()?.name }}</dd></div>
            <div><dt>{{ copy().role }}</dt><dd>{{ roleLabel() }}</dd></div>
          </dl>
          <p class="fine">{{ copy().contactLead }}</p>
          <app-form-field [label]="copy().phoneLabel" [hint]="copy().phoneHint" [error]="phoneError()" controlId="settings-phone">
            <app-sf-input-mask
              preset="thaiPhone"
              [value]="phone()"
              [placeholder]="copy().phoneLabel"
              (valueChange)="phone.set($event)"
              (blur)="phoneTouched.set(true)"
            />
          </app-form-field>
          <app-form-field [label]="copy().nationalIdLabel" [hint]="copy().nationalIdHint" [error]="nationalIdError()" controlId="settings-id">
            <app-sf-input-mask
              preset="thaiId"
              [value]="nationalId()"
              [placeholder]="copy().nationalIdLabel"
              (valueChange)="nationalId.set($event)"
              (blur)="idTouched.set(true)"
            />
          </app-form-field>
          <div class="row">
            <app-sf-button [content]="copy().saveContact" variant="primary" [stateMotion]="true" (clicked)="saveContact()" />
          </div>
        </app-section-card>

        <app-section-card [title]="copy().theme" [subtitle]="copy().themeLead" glowTone="primary">
          <div class="row">
            <app-sf-button
              [content]="theme.isDark() ? copy().useLight : copy().useDark"
              variant="outline"
              [stateMotion]="true"
              (clicked)="theme.toggleTheme()"
            />
          </div>
          <div class="swatches" role="list">
            @for (item of templates; track item.id) {
              <button
                type="button"
                class="swatch"
                role="listitem"
                [class.is-active]="theme.template() === item.id"
                [attr.data-template]="item.id"
                [attr.aria-pressed]="theme.template() === item.id"
                (click)="theme.applyTemplate(item.id)"
              >
                <span class="swatch__chip" aria-hidden="true"></span>
                <span>{{ item.label }}</span>
              </button>
            }
          </div>
        </app-section-card>

        <app-section-card [title]="copy().density" [subtitle]="copy().densityLead" glowTone="primary">
          <div class="row">
            <app-sf-button
              [content]="copy().comfortable"
              [variant]="prefs.density() === 'comfortable' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setDensity('comfortable')"
            />
            <app-sf-button
              [content]="copy().compact"
              [variant]="prefs.density() === 'compact' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setDensity('compact')"
            />
          </div>
        </app-section-card>

        <app-section-card [title]="copy().language" [subtitle]="copy().languageLead" glowTone="primary">
          <div class="row">
            <app-sf-button
              [content]="copy().thai"
              [variant]="prefs.locale() === 'th' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setLocale('th')"
            />
            <app-sf-button
              [content]="copy().english"
              [variant]="prefs.locale() === 'en' ? 'primary' : 'outline'"
              [stateMotion]="true"
              (clicked)="prefs.setLocale('en')"
            />
          </div>
        </app-section-card>

        <app-section-card [title]="copy().motion" [subtitle]="copy().motionLead" glowTone="primary">
          <div class="row wrap">
            @for (item of motionOptions(); track item.id) {
              <app-sf-button
                [content]="item.label"
                [variant]="prefs.motion() === item.id ? 'primary' : 'outline'"
                [stateMotion]="true"
                (clicked)="prefs.setMotion(item.id)"
              />
            }
          </div>
        </app-section-card>

        <app-section-card [title]="copy().notices" [subtitle]="copy().noticesLead" glowTone="primary">
          <div class="switch-row">
            <span id="settings-notices-label">{{ copy().showNotices }}</span>
            <app-sf-switch
              [checked]="prefs.noticesEnabled()"
              [ariaLabel]="copy().showNotices"
              (checkedChange)="prefs.setNoticesEnabled($event)"
            />
          </div>
        </app-section-card>
      </div>
    </app-page-workspace>
  `,
  styles: `
    .settings-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4, 16px); }
    .meta { display: grid; gap: 10px; margin: 0 0 12px; }
    .fine { margin: 0 0 10px; }
    .meta dt { font-size: 12px; color: var(--muted); }
    .meta dd { margin: 2px 0 0; }
    .row { display: flex; gap: 8px; margin-top: 8px; }
    .wrap { flex-wrap: wrap; }
    .switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .swatch {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      padding: 10px;
      border-radius: var(--radius-sm, 10px);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--surface) 88%, transparent);
      color: inherit;
      font: inherit;
      cursor: pointer;
      transition: border-color 180ms var(--ease-nordic, ease), box-shadow 180ms var(--ease-nordic, ease), transform 180ms var(--ease-nordic, ease);
    }
    .swatch:hover { border-color: color-mix(in srgb, var(--primary) 45%, var(--line)); }
    .swatch.is-active {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 22%, transparent);
    }
    .swatch__chip {
      width: 100%;
      height: 28px;
      border-radius: 8px;
      background: linear-gradient(135deg, var(--swatch-a), var(--swatch-b));
    }
    .swatch[data-template='royal'] { --swatch-a: #3154cc; --swatch-b: #7c5cff; }
    .swatch[data-template='ocean'] { --swatch-a: #0e7490; --swatch-b: #22d3ee; }
    .swatch[data-template='forest'] { --swatch-a: #047857; --swatch-b: #34d399; }
    .swatch[data-template='sunset'] { --swatch-a: #c2410c; --swatch-b: #fb7185; }
    @media (prefers-reduced-motion: no-preference) {
      :host-context(html:not([data-motion='reduce'])) .swatch:hover { transform: translateY(-1px); }
    }
    :host-context(html[data-motion='full']) .swatch:hover { transform: translateY(-1px); }
    :host-context(html[data-motion='reduce']) .swatch:hover { transform: none; }
    @media (max-width: 900px) {
      .settings-grid { grid-template-columns: 1fr; }
      .swatches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `,
})
export class SettingsPage {
  protected readonly theme = inject(ThemeService);
  protected readonly prefs = inject(PreferencesService);
  protected readonly session = inject(SessionService);
  private readonly notice = inject(ShellNotice);
  protected readonly phone = signal(readContact('phone'));
  protected readonly nationalId = signal(readContact('nationalId'));
  protected readonly phoneTouched = signal(false);
  protected readonly idTouched = signal(false);
  protected readonly phoneError = computed(() => {
    localeSignal();
    return this.phoneTouched() ? thaiPhoneError(this.phone(), t('phoneInvalid')) : '';
  });
  protected readonly nationalIdError = computed(() => {
    localeSignal();
    return this.idTouched() ? thaiNationalIdError(this.nationalId(), t('nationalIdInvalid')) : '';
  });
  protected readonly templates = SHELL_TEMPLATES;
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      settingsTitle: t('settingsTitle'),
      settingsLead: t('settingsLead'),
      settingsSaved: t('settingsSaved'),
      workspace: t('workspace'),
      profile: t('profile'),
      profileLead: t('profileLead'),
      name: t('name'),
      role: t('role'),
      theme: t('theme'),
      themeLead: t('themeLead'),
      useLight: t('useLight'),
      useDark: t('useDark'),
      density: t('density'),
      densityLead: t('densityLead'),
      comfortable: t('comfortable'),
      compact: t('compact'),
      language: t('language'),
      languageLead: t('languageLead'),
      thai: t('thai'),
      english: t('english'),
      motion: t('motion'),
      motionLead: t('motionLead'),
      notices: t('notices'),
      noticesLead: t('noticesLead'),
      showNotices: t('showNotices'),
      contactLead: t('contactLead'),
      phoneLabel: t('phoneLabel'),
      phoneHint: t('phoneHint'),
      nationalIdLabel: t('nationalIdLabel'),
      nationalIdHint: t('nationalIdHint'),
      saveContact: t('saveContact'),
    };
  });
  protected readonly motionOptions = computed(() => {
    localeSignal();
    return [
      { id: 'system' as MotionPref, label: t('motionSystem') },
      { id: 'reduce' as MotionPref, label: t('motionReduce') },
      { id: 'full' as MotionPref, label: t('motionFull') },
    ];
  });

  protected roleLabel(): string {
    localeSignal();
    const role = this.session.role();
    if (role === 'admin') return t('roleAdmin');
    if (role === 'lead') return t('roleLead');
    if (role === 'member') return t('roleMember');
    return '—';
  }

  protected saveContact(): void {
    this.phoneTouched.set(true);
    this.idTouched.set(true);
    if (this.phoneError() || this.nationalIdError()) return;
    writeContact({ phone: this.phone(), nationalId: this.nationalId() });
    this.notice.success(t('contactSaved'));
  }
}

const CONTACT_KEY = 'es-contact';

function readContact(field: 'phone' | 'nationalId'): string {
  try {
    const raw = localStorage.getItem(CONTACT_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw) as { phone?: string; nationalId?: string };
    return parsed[field] ?? '';
  } catch {
    return '';
  }
}

function writeContact(value: { phone: string; nationalId: string }): void {
  try {
    localStorage.setItem(CONTACT_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
