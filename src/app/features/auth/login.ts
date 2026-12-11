import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EcosystemHubComponent } from '../../shared/ui/ecosystem-hub/ecosystem-hub';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EcosystemHubComponent, MotionWrapperComponent, SfButtonComponent],
  template: `
    <div class="login-cosmos">
      <app-sf-button
        class="theme-toggle"
        variant="outline"
        [content]="theme.isDark() ? 'โหมดสว่าง' : 'โหมดมืด'"
        [stateMotion]="true"
        (clicked)="theme.toggleTheme()"
      />
      <div class="login-layout">
        <app-ecosystem-hub mode="showcase" />
        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card" (submit)="enter($event)">
            <p class="fine">เทมเพลตองค์กร</p>
            <h1>เข้าสู่ระบบ</h1>
            <p class="fine">ใช้บัญชีเดโมเพื่อดูโครงหน้าจอ เมนู และชุดคอมโพเนนต์</p>
            <app-sf-button content="เข้าใช้แบบเดโม" variant="primary" [stateMotion]="true" (clicked)="enter($event)" />
          </form>
        </app-motion-wrapper>
      </div>
    </div>
  `,
  styles: `
    .theme-toggle { position: absolute; top: 16px; right: 16px; }
    .login-layout { width: min(980px, 100%); display: grid; gap: 20px; }
    h1 { margin: 4px 0 8px; }
    .login-card { display: flex; flex-direction: column; gap: 10px; }
    .login-card app-sf-button { align-self: flex-start; margin-top: 8px; }
  `,
})
export class LoginPage {
  protected readonly theme = inject(ThemeService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  protected enter(event: Event): void {
    event.preventDefault();
    this.session.signInDemo();
    void this.router.navigateByUrl('/home');
  }
}
