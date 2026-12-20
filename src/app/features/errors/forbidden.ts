import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localeSignal, t } from '../../core/i18n';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';

@Component({
  selector: 'app-forbidden-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageWorkspaceComponent, PageHeadComponent, EmptyStateComponent, SfButtonComponent, RouterLink],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head [title]="copy().title" [description]="copy().lead" />
      </div>
      <div main>
        <app-empty-state [title]="copy().title" [description]="copy().body" iconCss="e-circle-info">
          <a routerLink="/home">
            <app-sf-button [content]="copy().backHome" variant="primary" [stateMotion]="true" />
          </a>
        </app-empty-state>
      </div>
    </app-page-workspace>
  `,
})
export class ForbiddenPage {
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('forbiddenTitle'),
      lead: t('forbiddenLead'),
      body: t('forbiddenBody'),
      backHome: t('backHome'),
    };
  });
}
