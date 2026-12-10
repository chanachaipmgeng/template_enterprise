import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../../core/session';
import { ThemeService } from '../../core/theme.service';
import { MotionWrapperComponent } from '../../shared/motion/motion-wrapper';
import { EcosystemHubComponent } from '../../shared/ui/ecosystem-hub/ecosystem-hub';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EcosystemHubComponent, MotionWrapperComponent],
  template: `
    <div class="login-cosmos">
      <button type="button" class="theme-toggle e-btn e-outline" (click)="theme.toggleTheme()">
        {{ theme.isDark() ? 'โหมดสว่าง' : 'โหมดมืด' }}
      </button>
      <div class="login-layout">
        <app-ecosystem-hub mode="showcase" />
        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <form class="login-card" (submit)="enter($event)">
            <p class="fine">เทมเพลตองค์กร</p>
            <h1>เข้าสู่ระบบ</h1>
            <p class="fine">ใช้บัญชีเดโมเพื่อดูโครงหน้าจอ เมนู และชุดคอมโพเนนต์</p>
            <button type="submit" class="e-btn e-primary">เข้าใช้แบบเดโม</button>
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
    .login-card .e-btn { align-self: flex-start; margin-top: 8px; }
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
