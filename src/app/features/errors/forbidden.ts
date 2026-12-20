import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { t } from '../../core/i18n';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-forbidden-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageWorkspaceComponent, PageHeadComponent, EmptyStateComponent, SfButtonComponent, RouterLink],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head [title]="title" description="สิทธิ์ของบัญชีนี้ไม่ครอบคลุมหน้าดังกล่าว" />
      </div>
      <div main>
        <app-empty-state [title]="title" [description]="body">
          <a routerLink="/home">
            <app-sf-button content="กลับหน้าแรก" variant="primary" [stateMotion]="true" />
          </a>
        </app-empty-state>
      </div>
    </app-page-workspace>
  `,
})
export class ForbiddenPage {
  protected readonly title = t('forbiddenTitle');
  protected readonly body = t('forbiddenBody');
}
