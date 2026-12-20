import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageWorkspaceComponent, PageHeadComponent, EmptyStateComponent, SfButtonComponent, RouterLink],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head [title]="copy().title" [description]="copy().lead" />
      </div>
      <div main>
        <app-empty-state [title]="copy().title" [description]="copy().body" iconCss="e-search">
          <a routerLink="/home">
            <app-sf-button [content]="copy().backHome" variant="primary" [stateMotion]="true" />
          </a>
        </app-empty-state>
      </div>
    </app-page-workspace>
  `,
})
export class NotFoundPage {
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('notFoundTitle'),
      lead: t('notFoundLead'),
      body: t('notFoundBody'),
      backHome: t('backHome'),
    };
  });
}
