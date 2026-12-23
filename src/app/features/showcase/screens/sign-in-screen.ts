import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { MotionWrapperComponent } from '../../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfCheckboxComponent } from '../../../shared/sf/sf-checkbox/sf-checkbox';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';
import { SfTextboxComponent, type SfTextboxOptions } from '../../../shared/sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../../shared/ui/form-field/form-field';
import {
  SIGN_IN_DATASETS,
  datasetLabel,
  firstSignInIssue,
  hasSignInIssue,
  resetAccountIssue,
  signInIssues,
  type SignInField,
  type SignInIssues,
} from './sign-in-model';

const MODULES = ['หน้าแรก', 'โต๊ะทำงาน', 'แดชบอร์ด', 'รายการ', 'แคตตาล็อก', 'จอตัวอย่าง'] as const;

const EMPTY_ISSUES: SignInIssues = { username: '', password: '', dataset: '' };

@Component({
  selector: 'app-showcase-sign-in-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MotionWrapperComponent,
    FormFieldComponent,
    SfTextboxComponent,
    SfDropdownComponent,
    SfCheckboxComponent,
    SfButtonComponent,
  ],
  template: `
    <section class="sign ui-split-box" aria-labelledby="sign-in-title">
      <div class="sign-stage">
        <div class="sign-backdrop" aria-hidden="true">
          <span class="sign-blob sign-blob--a"></span>
          <span class="sign-blob sign-blob--b"></span>
          <span class="sign-blob sign-blob--c"></span>
        </div>

        <div class="sign-board">
          <div class="sign-art ui-rise">
            <span class="sign-art__wash" aria-hidden="true"></span>
            <span class="ui-grain" aria-hidden="true"></span>
            <div class="sign-brand">
              <div class="sign-brand__head">
                <span class="ui-brand-mark ui-pop" aria-hidden="true">{{ productMark }}</span>
                <span>
                  <strong>{{ productName }}</strong>
                  <span class="sign-kicker">เทมเพลตองค์กร</span>
                </span>
              </div>
              <p class="ui-eyebrow">จอตัวอย่าง</p>
              <h2 class="ui-heading-1">เข้าสู่พื้นที่ทำงานขององค์กร</h2>
              <p class="ui-lead">
                จอนี้จัดโครงหน้าเข้าสู่ระบบแบบสองฝั่งใหม่ด้วยแสงลอย ภาพเกรน และการ์ดกระจกแบบหน้าเข้าสู่ระบบของเชลล์
                กรอกแบบฟอร์มได้ในเครื่อง โดยไม่เปลี่ยนเซสชันที่ลงชื่ออยู่
              </p>
            </div>
            <div class="sign-hub">
              <span class="sign-hub__ring" aria-hidden="true"></span>
              <span class="sign-hub__core ui-brand-mark" aria-hidden="true">{{ productMark }}</span>
              <ul class="sign-modules" aria-label="โมดูลในเชลล์">
                @for (item of modules; track item; let i = $index) {
                  <li [style.--i]="i">{{ item }}</li>
                }
              </ul>
            </div>
          </div>

          <app-motion-wrapper class="sign-card-wrap" variant="scale-glass" [borderBeam]="true" [delay]="80">
            <div class="sign-card ui-glass-card" [class.ui-shake]="shake()">
              @if (done(); as result) {
                <p class="ui-eyebrow">สำเร็จในจอตัวอย่าง</p>
                <h2 id="sign-in-title" class="sign-card__title">เข้าสู่ระบบตัวอย่างแล้ว</h2>
                <p class="ui-lead">ชื่อผู้ใช้ {{ result.username }} · {{ result.dataset }}</p>
                <p class="ui-note">{{ result.remember ? 'จดจำชื่อผู้ใช้ไว้ในจอนี้' : 'ไม่ได้จดจำชื่อผู้ใช้' }}</p>
                <app-sf-button content="กรอกใหม่" variant="primary" cssClass="e-block" [stateMotion]="true" (clicked)="resetForm()" />
              } @else if (resetOpen()) {
                <p class="ui-eyebrow">ขอรีเซ็ตรหัสผ่าน</p>
                <h2 id="sign-in-title" class="sign-card__title">ลืมรหัสผ่าน</h2>
                <p class="ui-lead">ระบุชื่อผู้ใช้หรืออีเมล ระบบตัวอย่างจะรับคำขอไว้ในเครื่องเท่านั้น</p>
                @if (resetSent()) {
                  <p class="sign-ok" role="status">รับคำขอรีเซ็ตของ {{ resetAccount() }} แล้ว ไม่มีอะไรถูกส่งออกจากเบราว์เซอร์</p>
                } @else {
                  <form class="sign-form" (submit)="submitReset($event)">
                    <app-form-field label="ชื่อผู้ใช้หรืออีเมล" controlId="sign-in-reset" [error]="resetError()" [required]="true">
                      <app-sf-textbox
                        [value]="resetAccount()"
                        placeholder="ชื่อผู้ใช้หรืออีเมล"
                        [options]="resetOptions"
                        (valueChange)="resetAccount.set($event)"
                      />
                    </app-form-field>
                    <app-sf-button content="ส่งคำขอ" variant="primary" cssClass="e-block" [stateMotion]="true" (clicked)="submitReset($event)" />
                  </form>
                }
                <button type="button" class="sign-link ui-btn-reset ui-focus" (click)="closeReset()">กลับไปเข้าสู่ระบบ</button>
              } @else {
                <div class="sign-card__brand">
                  <span class="ui-brand-mark" aria-hidden="true">{{ productMark }}</span>
                  <span>
                    <strong>{{ productName }}</strong>
                    <span class="sign-kicker">เข้าสู่ระบบ</span>
                  </span>
                </div>
                <h2 id="sign-in-title" class="sign-card__title">เข้าสู่ระบบ</h2>
                <p class="ui-lead">กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ</p>
                <form class="sign-form" (submit)="submit($event)">
                  <app-form-field label="ชื่อผู้ใช้" controlId="sign-in-username" [error]="issues().username" [required]="true">
                    <app-sf-textbox
                      [value]="username()"
                      placeholder="ชื่อผู้ใช้"
                      [options]="usernameOptions"
                      (valueChange)="username.set($event)"
                    />
                  </app-form-field>
                  <app-form-field label="รหัสผ่าน" controlId="sign-in-password" [error]="issues().password" [required]="true">
                    <div class="sign-secret">
                      <app-sf-textbox
                        [value]="password()"
                        [type]="showPassword() ? 'text' : 'password'"
                        placeholder="รหัสผ่าน"
                        [options]="passwordOptions"
                        (valueChange)="password.set($event)"
                      />
                      <button
                        type="button"
                        class="sign-eye ui-btn-reset ui-focus"
                        [attr.aria-pressed]="showPassword()"
                        [attr.aria-label]="showPassword() ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                        (click)="showPassword.set(!showPassword())"
                      >
                        <span class="e-icons e-eye" aria-hidden="true"></span>
                        <span>{{ showPassword() ? 'ซ่อน' : 'แสดง' }}</span>
                      </button>
                    </div>
                  </app-form-field>
                  <app-form-field label="ชุดข้อมูล" controlId="sign-in-dataset" [error]="issues().dataset" [required]="true">
                    <app-sf-dropdown
                      [data]="datasets"
                      [value]="dataset()"
                      placeholder="เลือกชุดข้อมูล"
                      [showClearButton]="true"
                      (valueChange)="dataset.set($event)"
                    />
                  </app-form-field>
                  <div class="sign-row">
                    <app-sf-checkbox label="จดจำฉันไว้" [checked]="remember()" (checkedChange)="remember.set($event)" />
                    <button type="button" class="sign-link ui-btn-reset ui-focus" (click)="openReset()">ลืมรหัสผ่าน?</button>
                  </div>
                  <app-sf-button content="เข้าสู่ระบบ" variant="primary" cssClass="e-block" [stateMotion]="true" (clicked)="submit($event)" />
                </form>
                <p class="ui-note">บัญชีตัวอย่างไม่เปลี่ยนเซสชันของเชลล์</p>
              }
            </div>
          </app-motion-wrapper>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sign { min-width: 0; }
    .sign-stage {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      min-width: 0;
      padding: var(--space-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: color-mix(in srgb, var(--surface-glass) 82%, transparent);
    }
    .sign-backdrop { position: absolute; inset: 0; z-index: var(--z-below); pointer-events: none; }
    .sign-backdrop::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 42%, transparent 36%, color-mix(in srgb, var(--paper) 48%, transparent) 100%);
    }
    .sign-blob {
      position: absolute;
      width: 28rem;
      height: 28rem;
      border-radius: 50%;
      filter: blur(48px);
      opacity: 0.9;
      animation: sign-float var(--atmosphere-drift, 46s) ease-in-out infinite alternate;
    }
    .sign-blob--a {
      top: -10rem;
      left: -8rem;
      background: radial-gradient(circle, color-mix(in srgb, var(--brand-2) 46%, transparent), transparent 66%);
    }
    .sign-blob--b {
      right: -9rem;
      top: 2rem;
      background: radial-gradient(circle, color-mix(in srgb, var(--ai-accent) 40%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 0.8);
      animation-direction: alternate-reverse;
    }
    .sign-blob--c {
      bottom: -12rem;
      left: 28%;
      background: radial-gradient(circle, color-mix(in srgb, var(--coral) 30%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 1.15);
    }
    @keyframes sign-float {
      from { transform: translate3d(-4%, -3%, 0) scale(1); }
      to { transform: translate3d(5%, 4%, 0) scale(1.08); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .sign-blob { animation: none; }
    }
    :host-context(html[data-motion='reduce']) .sign-blob { animation: none; }

    .sign-board {
      position: relative;
      z-index: var(--z-base);
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(18rem, 24rem);
      gap: var(--space-4);
      align-items: center;
      min-width: 0;
    }
    .sign-art {
      position: relative;
      overflow: hidden;
      display: grid;
      gap: var(--space-4);
      min-width: 0;
      min-height: 32rem;
      padding: var(--space-5);
      padding-inline-end: calc(var(--space-8) + var(--space-4));
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-rail);
      background: color-mix(in srgb, var(--surface) 72%, var(--brand-2) 10%);
      box-shadow: var(--shadow-floating);
    }
    .sign-art__wash {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(62% 70% at 22% 74%, color-mix(in srgb, var(--brand-2) 72%, transparent), transparent 70%),
        radial-gradient(56% 62% at 84% 24%, color-mix(in srgb, var(--ai-accent) 66%, transparent), transparent 70%),
        radial-gradient(48% 48% at 64% 92%, color-mix(in srgb, var(--coral) 52%, transparent), transparent 72%);
      filter: saturate(1.25);
    }
    .sign-brand, .sign-hub { position: relative; z-index: var(--z-base); }
    .sign-brand { display: grid; gap: var(--space-2); min-width: 0; }
    .sign-brand__head, .sign-card__brand { display: flex; align-items: center; gap: var(--space-2-5); }
    .sign-brand__head span:last-child, .sign-card__brand span:last-child { display: grid; line-height: var(--leading-tight); }
    .sign-kicker {
      color: var(--primary-bright);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
    }
    .sign-hub {
      position: relative;
      min-height: 16rem;
      margin-top: var(--space-2);
    }
    .sign-hub__ring {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 11.5rem;
      height: 11.5rem;
      border: 1px dashed color-mix(in srgb, var(--ink) 28%, transparent);
      border-radius: 50%;
      transform: translate(-50%, -50%);
    }
    .sign-hub__core {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
    }
    .sign-modules { margin: 0; padding: 0; list-style: none; }
    .sign-modules li {
      position: absolute;
      left: 50%;
      top: 50%;
      padding: var(--space-1-5) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--surface-glass-strong) 88%, transparent);
      color: var(--ink);
      font-size: var(--text-sm);
      font-weight: 700;
      white-space: nowrap;
      transform:
        translate(-50%, -50%)
        rotate(calc(var(--i) * 60deg))
        translateY(-6.4rem)
        rotate(calc(var(--i) * -60deg));
    }
    .sign-card-wrap {
      position: relative;
      z-index: var(--z-raised);
      width: 100%;
      margin-inline-start: calc(var(--space-8) * -1.5);
    }
    .sign-card {
      display: grid;
      gap: var(--space-3);
      width: 100%;
      background: color-mix(in srgb, var(--surface) 74%, transparent);
    }
    .sign-card__title { margin: 0; font-size: var(--text-xl); line-height: var(--leading-tight); letter-spacing: -0.03em; }
    .sign-form { display: grid; gap: var(--space-3); }
    .sign-secret { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-2); align-items: center; }
    .sign-eye {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      min-height: 36px;
      padding: 0 var(--space-2);
      border-radius: var(--radius-sm);
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 700;
      cursor: pointer;
    }
    .sign-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .sign-link {
      min-height: 32px;
      border-bottom: 1px solid color-mix(in srgb, var(--ink) 40%, transparent);
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .sign-ok { margin: 0; color: var(--ink); }
    .sign-card app-sf-button { display: block; width: 100%; }
    :host ::ng-deep .sign-card app-sf-button app-motion-wrapper,
    :host ::ng-deep .sign-card app-sf-button .motion-wrap { display: flex; width: 100%; }
    :host ::ng-deep .sign-card .e-btn {
      min-height: 44px;
      border-radius: var(--radius-pill);
      font-weight: 700;
    }

    @container (max-width: 44rem) {
      .sign-board { grid-template-columns: minmax(0, 1fr); align-items: start; }
      .sign-art {
        min-height: 0;
        padding-inline-end: var(--space-5);
        padding-bottom: calc(var(--space-8) + var(--space-5));
        border-radius: var(--radius-panel);
      }
      .sign-hub { min-height: 0; }
      .sign-hub__ring, .sign-hub__core { display: none; }
      .sign-modules { display: flex; flex-wrap: wrap; gap: var(--space-2); }
      .sign-modules li { position: static; transform: none; }
      .sign-card-wrap { margin-inline-start: 0; margin-top: calc(var(--space-8) * -1); }
    }
  `,
})
export class ShowcaseSignInScreen {
  protected readonly productMark = environment.productMark;
  protected readonly productName = environment.productName;
  protected readonly modules = MODULES;
  protected readonly datasets = SIGN_IN_DATASETS;
  protected readonly usernameOptions: SfTextboxOptions = {
    htmlAttributes: { id: 'sign-in-username', name: 'username', autocomplete: 'username' },
  };
  protected readonly passwordOptions: SfTextboxOptions = {
    htmlAttributes: { id: 'sign-in-password', name: 'password', autocomplete: 'current-password' },
  };
  protected readonly resetOptions: SfTextboxOptions = {
    htmlAttributes: { id: 'sign-in-reset', name: 'reset-account', autocomplete: 'username' },
  };

  protected readonly username = signal('');
  protected readonly password = signal('');
  protected readonly dataset = signal('shell-dev');
  protected readonly remember = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly attempted = signal(false);
  protected readonly shake = signal(false);
  protected readonly resetOpen = signal(false);
  protected readonly resetAccount = signal('');
  protected readonly resetError = signal('');
  protected readonly resetSent = signal(false);
  protected readonly done = signal<{ username: string; dataset: string; remember: boolean } | null>(null);

  protected readonly issues = computed(() =>
    this.attempted()
      ? signInIssues({ username: this.username(), password: this.password(), dataset: this.dataset() })
      : EMPTY_ISSUES,
  );

  protected submit(event: Event): void {
    event.preventDefault();
    this.attempted.set(true);
    const issues = signInIssues({
      username: this.username(),
      password: this.password(),
      dataset: this.dataset(),
    });
    const first = firstSignInIssue(issues);
    if (first || hasSignInIssue(issues)) {
      this.pulse();
      this.focusField(first ?? 'username');
      return;
    }
    this.done.set({
      username: this.username().trim(),
      dataset: datasetLabel(this.dataset()),
      remember: this.remember(),
    });
  }

  protected openReset(): void {
    this.resetOpen.set(true);
    this.resetSent.set(false);
    this.resetError.set('');
    this.resetAccount.set(this.username());
  }

  protected closeReset(): void {
    this.resetOpen.set(false);
    this.resetSent.set(false);
    this.resetError.set('');
  }

  protected submitReset(event: Event): void {
    event.preventDefault();
    const issue = resetAccountIssue(this.resetAccount());
    this.resetError.set(issue);
    if (issue) {
      this.pulse();
      queueMicrotask(() => document.getElementById('sign-in-reset')?.focus());
      return;
    }
    this.resetSent.set(true);
  }

  protected resetForm(): void {
    this.done.set(null);
    this.username.set('');
    this.password.set('');
    this.dataset.set('shell-dev');
    this.remember.set(false);
    this.showPassword.set(false);
    this.attempted.set(false);
  }

  private pulse(): void {
    this.shake.set(false);
    queueMicrotask(() => this.shake.set(true));
  }

  private focusField(field: SignInField): void {
    const id = field === 'dataset' ? 'sign-in-dataset' : `sign-in-${field}`;
    queueMicrotask(() => {
      const node = document.getElementById(id);
      if (node instanceof HTMLElement) node.focus();
      else document.querySelector<HTMLElement>(`#${id} input, [id="${id}"] input`)?.focus();
    });
  }
}
