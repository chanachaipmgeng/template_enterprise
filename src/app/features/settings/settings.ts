import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageWorkspaceComponent, PageHeadComponent, SectionCardComponent],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head title="ตั้งค่า" description="พื้นที่ว่างสำหรับค่าคอนฟิกระบบในอนาคต" breadcrumb="พื้นที่ทำงาน" />
      </div>
      <div main>
        <app-section-card title="ยังไม่มีรายการตั้งค่า" subtitle="หน้านี้เตรียมไว้ให้ต่อโมดูลองค์กร" glowTone="primary">
          <div class="empty-state">ยังไม่ได้เปิดการตั้งค่าในเทมเพลตนี้</div>
        </app-section-card>
      </div>
    </app-page-workspace>
  `,
})
export class SettingsPage {}
