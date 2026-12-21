import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { StatusScreenComponent } from '../../shared/ui/status-screen/status-screen';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusScreenComponent, SfButtonComponent],
  template: `
    <app-status-screen [embedded]="true" [title]="copy().title" [lead]="copy().body" defaultLayout="visual" badge="404">
      <ng-container actions>
        <app-sf-button [content]="copy().backHome" variant="primary" [stateMotion]="true" (clicked)="home()" />
        <app-sf-button [content]="copy().goBack" variant="outline" [stateMotion]="true" (clicked)="back()" />
      </ng-container>
    </app-status-screen>
  `,})
export class NotFoundPage {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('notFoundTitle'),
      body: t('notFoundBody'),
      backHome: t('backHome'),
      goBack: t('goBack'),
    };
  });

  protected home(): void {
    void this.router.navigateByUrl('/home');
  }

  protected back(): void {
    this.location.back();
  }
}
