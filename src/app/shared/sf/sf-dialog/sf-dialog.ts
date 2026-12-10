import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { AnimationSettingsModel, DialogModule } from '@syncfusion/ej2-angular-popups';
import { ViewportService } from '../../../core/viewport.service';

@Component({
  selector: 'app-sf-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogModule],
  template: `
    <ejs-dialog
      [header]="header()"
      [width]="resolvedWidth()"
      [visible]="visible()"
      [isModal]="true"
      [showCloseIcon]="true"
      [closeOnEscape]="true"
      [animationSettings]="animation"
      (close)="closed.emit()"
    >
      <ng-template #content>
        <ng-content />
        <ng-content select="[footer]" />
      </ng-template>
    </ejs-dialog>
  `,
})
export class SfDialogComponent {
  private readonly viewport = inject(ViewportService);
  readonly header = input('');
  readonly width = input('560px');
  readonly visible = input(false);
  readonly closed = output<void>();
  protected readonly animation: AnimationSettingsModel = { effect: 'Fade', duration: 180 };
  protected readonly resolvedWidth = computed(() =>
    this.viewport.isMobile() ? 'calc(100vw - 16px)' : this.width(),
  );
}
