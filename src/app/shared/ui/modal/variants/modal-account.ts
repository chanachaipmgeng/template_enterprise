import { ChangeDetectionStrategy, Component, computed, effect, inject, model, output, signal, untracked } from '@angular/core';
import { ConfirmService } from '../../../../core/confirm.service';
import { localeSignal, t, type Locale, type MessageKey } from '../../../../core/i18n';
import { PreferencesService, type Density, type MotionPref } from '../../../../core/preferences';
import { SessionService, type AccessRole } from '../../../../core/session';
import { ShellNotice } from '../../../../core/shell-notice';
import { ThemeService } from '../../../../core/theme.service';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfSwitchComponent } from '../../../sf/sf-switch/sf-switch';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { ModalComponent } from '../modal';
import { ModalGroupComponent, ModalRowComponent } from '../modal-group';
import { ModalNavComponent, type ModalNavGroup } from '../modal-nav';

const ROLE_KEY: Record<AccessRole, MessageKey> = { admin: 'roleAdmin', lead: 'roleLead', member: 'roleMember' };

/**
 * Account settings for the signed-in person: a sidebar of sections and a panel. Every control is wired to the real
 * services (`SessionService`, `PreferencesService`, `ThemeService`), so a change shows in the shell straight away.
 * Locking and signing out are handed back to the shell through outputs; signing out asks first.
 */
@Component({
  selector: 'app-modal-account',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalNavComponent, ModalGroupComponent, ModalRowComponent, SfSwitchComponent, SfTextboxComponent, SfButtonComponent],
  template: `
    <app-modal #m [(open)]="open" [title]="copy().title" size="lg" [bare]="true" [flush]="true">
      @if (m.mounted()) {
        <div class="ac">
          <app-modal-nav
            class="ac-nav"
            idPrefix="ac-tab"
            [groups]="groups()"
            [(value)]="section"
            [label]="copy().title"
            [userId]="user()?.id ?? ''"
            [userName]="user()?.name ?? ''"
            [userEmail]="user()?.email ?? ''"
          />
          <div class="ac-main">
            <header class="ac-head">
              <h2 class="ac-title">{{ sectionTitle() }}</h2>
              <app-sf-button
                variant="flat"
                cssClass="e-round e-small e-icon-btn"
                iconCss="e-icons e-close"
                [ariaLabel]="copy().close"
                [title]="copy().close"
                [stateMotion]="true"
                (clicked)="m.close()"
              />
            </header>
            <div class="ac-panel" role="tabpanel" id="ac-tab-panel" [attr.aria-labelledby]="'ac-tab-' + section()">
              @switch (section()) {
                @case ('profile') {
                  <div class="ac-section ui-fade">
                    <app-modal-group [title]="copy().profile" [description]="copy().profileLead">
                      <app-modal-row [label]="copy().name">
                        <div class="ac-inline">
                          <app-sf-textbox [value]="draftName()" (valueChange)="draftName.set($event)" />
                          <app-sf-button [content]="copy().nameSave" variant="primary" [disabled]="!canSaveName()" [stateMotion]="true" (clicked)="saveName()" />
                        </div>
                      </app-modal-row>
                      <app-modal-row [label]="copy().email" [hint]="copy().emailHint">
                        <span class="ac-static">{{ user()?.email }}</span>
                      </app-modal-row>
                      <app-modal-row [label]="copy().role">
                        <span class="ui-tag ac-role">{{ roleLabel() }}</span>
                      </app-modal-row>
                    </app-modal-group>
                  </div>
                }
                @case ('security') {
                  <div class="ac-section ui-fade">
                    <app-modal-group [title]="copy().security">
                      <app-modal-row [label]="copy().lock" [hint]="copy().lockHint">
                        <div><app-sf-button [content]="copy().lock" [stateMotion]="true" (clicked)="lock(m)" /></div>
                      </app-modal-row>
                      <app-modal-row [label]="copy().signOut" [hint]="copy().signOutHint">
                        <div><app-sf-button [content]="copy().signOut" variant="danger" cssClass="e-outline" [stateMotion]="true" (clicked)="signOut(m)" /></div>
                      </app-modal-row>
                    </app-modal-group>
                  </div>
                }
                @case ('preferences') {
                  <div class="ac-section ui-fade">
                    <app-modal-group [title]="copy().preferences">
                      <app-modal-row [label]="copy().darkMode">
                        <app-sf-switch [ariaLabel]="copy().darkMode" [checked]="theme.isDark()" (checkedChange)="theme.toggleTheme()" />
                      </app-modal-row>
                      <app-modal-row [label]="copy().language">
                        <div class="ac-seg" role="radiogroup" [attr.aria-label]="copy().language">
                          @for (item of languages(); track item.id) {
                            <button type="button" role="radio" class="ac-seg__item ui-motion ui-press" [class.is-on]="prefs.locale() === item.id" [attr.aria-checked]="prefs.locale() === item.id" (click)="prefs.setLocale(item.id)">{{ item.label }}</button>
                          }
                        </div>
                      </app-modal-row>
                      <app-modal-row [label]="copy().density">
                        <div class="ac-seg" role="radiogroup" [attr.aria-label]="copy().density">
                          @for (item of densities(); track item.id) {
                            <button type="button" role="radio" class="ac-seg__item ui-motion ui-press" [class.is-on]="prefs.density() === item.id" [attr.aria-checked]="prefs.density() === item.id" (click)="prefs.setDensity(item.id)">{{ item.label }}</button>
                          }
                        </div>
                      </app-modal-row>
                      <app-modal-row [label]="copy().motion">
                        <div class="ac-seg" role="radiogroup" [attr.aria-label]="copy().motion">
                          @for (item of motions(); track item.id) {
                            <button type="button" role="radio" class="ac-seg__item ui-motion ui-press" [class.is-on]="prefs.motion() === item.id" [attr.aria-checked]="prefs.motion() === item.id" (click)="prefs.setMotion(item.id)">{{ item.label }}</button>
                          }
                        </div>
                      </app-modal-row>
                    </app-modal-group>
                  </div>
                }
                @case ('notices') {
                  <div class="ac-section ui-fade">
                    <app-modal-group [title]="copy().notices" [description]="copy().noticesLead">
                      <app-modal-row [label]="copy().notices">
                        <app-sf-switch [ariaLabel]="copy().notices" [checked]="prefs.noticesEnabled()" (checkedChange)="prefs.setNoticesEnabled($event)" />
                      </app-modal-row>
                    </app-modal-group>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      }
    </app-modal>
  `,
  styles: `
    .ac { display: grid; grid-template-columns: 250px minmax(0, 1fr); min-height: min(520px, 70dvh); min-width: 0; }
    .ac-nav { border-inline-end: 1px solid var(--line); background: color-mix(in srgb, var(--primary-bright) 4%, transparent); }
    .ac-main { display: flex; flex-direction: column; min-width: 0; }
    .ac-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-4) var(--space-5) var(--space-3); border-bottom: 1px solid var(--line); }
    .ac-title { margin: 0; font-size: var(--text-lg); font-weight: 700; }
    .ac-panel { flex: 1; padding: var(--space-4) var(--space-5) var(--space-5); overflow: auto; }
    .ac-inline { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .ac-inline app-sf-textbox { flex: 1 1 200px; }
    .ac-static { padding-top: var(--space-2); overflow-wrap: anywhere; }
    .ac-role { --tag-tone: var(--primary-bright); justify-self: start; width: fit-content; }
    .ac-seg { display: inline-flex; flex-wrap: wrap; gap: var(--space-0-5); padding: var(--space-0-5); border: 1px solid var(--border-glass); border-radius: var(--radius-pill); background: var(--surface-glass); }
    .ac-seg__item { padding: var(--space-1) var(--space-3); border: 0; border-radius: var(--radius-pill); background: transparent; color: var(--muted); font: inherit; font-size: var(--text-sm); font-weight: 600; cursor: pointer; }
    .ac-seg__item:hover { color: var(--ink); }
    .ac-seg__item.is-on { background: var(--primary); color: var(--on-primary); }
    .ac-seg__item:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    @media (max-width: 640px) {
      .ac { grid-template-columns: minmax(0, 1fr); }
      .ac-nav { border-inline-end: 0; border-bottom: 1px solid var(--line); }
      .ac-head { order: -1; }
      .ac-main { display: contents; }
      .ac-panel { padding: var(--space-3-5) var(--space-4) var(--space-4); }
    }
  `,
})
export class ModalAccountComponent {
  protected readonly session = inject(SessionService);
  protected readonly prefs = inject(PreferencesService);
  protected readonly theme = inject(ThemeService);
  private readonly notice = inject(ShellNotice);
  private readonly confirm = inject(ConfirmService);

  readonly open = model(false);
  readonly lockRequested = output<void>();
  readonly signOutRequested = output<void>();

  protected readonly user = this.session.user;
  protected readonly section = signal('profile');
  protected readonly draftName = signal('');

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('modalAccountTitle'),
    close: t('close'),
    profile: t('modalAccountProfile'),
    profileLead: t('modalAccountProfileLead'),
    security: t('modalAccountSecurity'),
    preferences: t('modalAccountPreferences'),
    notices: t('modalAccountNotices'),
    noticesLead: t('modalAccountNoticesLead'),
    name: t('modalAccountName'),
    nameSave: t('modalAccountNameSave'),
    email: t('modalAccountEmail'),
    emailHint: t('modalAccountEmailHint'),
    role: t('roleLabel'),
    lock: t('lockSession'),
    lockHint: t('modalAccountLockHint'),
    signOut: t('signOut'),
    signOutHint: t('modalAccountSignOutHint'),
    darkMode: t('darkMode'),
    language: t('language'),
    density: t('density'),
    motion: t('motion'),
  }));

  protected readonly groups = computed<readonly ModalNavGroup[]>(() => (localeSignal(), [
    {
      id: 'account',
      label: t('modalAccountGroupAccount'),
      items: [
        { id: 'profile', label: t('modalAccountProfile'), glyph: 'user' },
        { id: 'security', label: t('modalAccountSecurity'), glyph: 'shield' },
      ],
    },
    {
      id: 'general',
      label: t('modalAccountGroupGeneral'),
      items: [
        { id: 'preferences', label: t('modalAccountPreferences'), glyph: 'palette' },
        { id: 'notices', label: t('modalAccountNotices'), glyph: 'bell' },
      ],
    },
  ]));

  protected readonly sectionTitle = computed(() => {
    const id = this.section();
    return this.groups().flatMap((group) => group.items).find((item) => item.id === id)?.label ?? '';
  });
  protected readonly roleLabel = computed(() => {
    localeSignal();
    const role = this.user()?.role;
    return role ? t(ROLE_KEY[role]) : '';
  });
  protected readonly languages = computed(() => (localeSignal(), [
    { id: 'th' as Locale, label: t('thai') },
    { id: 'en' as Locale, label: t('english') },
  ]));
  protected readonly densities = computed(() => (localeSignal(), [
    { id: 'comfortable' as Density, label: t('comfortable') },
    { id: 'compact' as Density, label: t('compact') },
  ]));
  protected readonly motions = computed(() => (localeSignal(), [
    { id: 'system' as MotionPref, label: t('motionSystem') },
    { id: 'reduce' as MotionPref, label: t('motionReduce') },
    { id: 'full' as MotionPref, label: t('motionFull') },
  ]));
  protected readonly canSaveName = computed(() => {
    const draft = this.draftName().trim();
    return !!draft && draft !== this.user()?.name;
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.section.set('profile');
          this.draftName.set(this.session.user()?.name ?? '');
        });
      }
    });
  }

  protected saveName(): void {
    if (!this.canSaveName()) return;
    this.session.rename(this.draftName());
    this.notice.success(t('modalAccountNameSaved'));
  }

  protected lock(frame: ModalComponent): void {
    frame.close();
    this.lockRequested.emit();
  }

  protected async signOut(frame: ModalComponent): Promise<void> {
    const ok = await this.confirm.ask({ message: t('modalAccountSignOutAsk'), confirmLabel: t('signOut') });
    if (!ok) return;
    frame.close();
    this.signOutRequested.emit();
  }
}
