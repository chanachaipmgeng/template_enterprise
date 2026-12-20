import { ErrorHandler, Injectable, inject } from '@angular/core';
import { PreferencesService } from './preferences';
import { ShellNotice } from './shell-notice';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private readonly notice = inject(ShellNotice);
  private readonly prefs = inject(PreferencesService);

  handleError(error: unknown): void {
    console.error(error);
    if (this.prefs.noticesEnabled()) {
      this.notice.error('เกิดข้อผิดพลาดในแอป ลองรีเฟรชหน้านี้');
    }
  }
}
