import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { AnimatedNumberComponent } from '../../../shared/motion/animated-number';
import { LivePulseComponent } from '../../../shared/motion/live-pulse';
import { FilterChipOption, FilterChipsComponent } from '../../../shared/ui/filter-chips/filter-chips';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';
import { SfChipsComponent, type SfChip } from '../../../shared/sf/sf-chips/sf-chips';
import { SfMessageComponent } from '../../../shared/sf/sf-message/sf-message';
import { SfSkeletonComponent } from '../../../shared/sf/sf-skeleton/sf-skeleton';
import { SfToastComponent, SfToastService } from '../../../shared/sf/sf-toast/sf-toast';
import { SfTooltipComponent } from '../../../shared/sf/sf-tooltip/sf-tooltip';
import { PORTRAIT, SHOWCASE_PEOPLE } from '../fixtures';

const QUEUES: FilterChipOption[] = [
  { id: 'all', label: 'ทั้งหมด', count: 12 },
  { id: 'open', label: 'เปิดอยู่', count: 7 },
  { id: 'review', label: 'รอตรวจ', count: 3 },
];

const TAGS: readonly SfChip[] = [
  { value: 'docs', text: 'เอกสาร', avatarText: 'ด' },
  { value: 'cover', text: 'รูปหน้าปก', avatarText: 'ร' },
  { value: 'rush', text: 'ด่วน', leadingIconCss: 'e-icons e-clock' },
];

@Component({
  selector: 'app-showcase-surface-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    StatusBadgeComponent,
    LivePulseComponent,
    AnimatedNumberComponent,
    FilterChipsComponent,
    SfChipsComponent,
    SfTooltipComponent,
    SfMessageComponent,
    SfToastComponent,
    SfSkeletonComponent,
  ],
  template: `
    <app-sf-toast [position]="{ X: 'Right', Y: 'Bottom' }" [timeOut]="3200" [showProgressBar]="true" [newestOnTop]="true" />
    <div class="surface">
      <app-section-card title="สถานะคิว" [subtitle]="'ผู้ดูแล ' + owner.name + ' · ' + owner.team" badge="R-204">
        <button actions type="button" class="e-btn e-small" (click)="reveal()">
          {{ loading() ? 'แสดงยอดคิว' : 'รวมยอดอีกครั้ง' }}
        </button>
        <div class="strip">
          <app-status-badge label="เปิดอยู่" tone="info" />
          <app-sf-tooltip content="มาลา ศรีสุขยังไม่ส่งรูปหน้าปก เปิดได้จากหน้าแฟ้ม" position="TopCenter">
            <app-status-badge label="รอรูป" tone="warning" />
          </app-sf-tooltip>
          <app-live-pulse label="คิวสด" tone="info" />
        </div>
        <div class="filters">
          <app-filter-chips [options]="queues" [value]="queue()" (valueChange)="queue.set($event)" />
        </div>
        @if (loading()) {
          <div class="skel">
            <div class="avatar-skel">
              <app-sf-skeleton shape="Circle" width="40px" height="40px" label="กำลังโหลด" />
            </div>
            <div class="skel-copy">
              <app-sf-skeleton shape="Text" width="160px" label="กำลังโหลด" />
              <app-sf-skeleton shape="Text" width="96px" label="กำลังโหลด" />
              <app-sf-skeleton shape="Rectangle" width="100%" height="36px" label="กำลังโหลดยอด" />
            </div>
          </div>
        } @else {
          <div class="owner-row">
            <img class="owner-photo" [src]="portrait" [alt]="owner.name" width="40" height="40" />
            <div>
              <strong>{{ owner.name }}</strong>
              <p class="fine">{{ owner.subtitle }} · {{ owner.team }}</p>
            </div>
            <app-animated-number [value]="queueCount()" suffix=" รายการ" />
          </div>
        }
      </app-section-card>

      <app-section-card title="ป้ายบนคำขอ" subtitle="คนละชุดกับตัวกรองคิวด้านบน">
        <app-sf-chips [chips]="tags" [value]="tag()" selection="Single" (valueChange)="tag.set($event)" />
        <p class="fine">ป้ายที่เลือก: {{ tagLabel() }}</p>
      </app-section-card>

      <app-section-card title="ข้อความของคำขอ" subtitle="สิ่งที่ทีมควรรู้ก่อนปิดรอบนี้" glowTone="ai">
        <div class="stack">
          <app-sf-message content="บันทึกสถานะคำขอ R-204 แล้ว" severity="Success" variant="Outlined" />
          <app-sf-message content="ยังขาดรูปหน้าปกจากมาลา ศรีสุข" severity="Warning" [compact]="true" />
          <app-sf-message content="อร ทิพย์ตรวจถ้อยคำช่วงบ่ายวันนี้" severity="Info" variant="Text" [dismissible]="true" />
          <button type="button" class="e-btn e-small" (click)="pingOwner()">แจ้งผู้ดูแลเรื่องรูป</button>
        </div>
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .surface { display: grid; gap: var(--space-3-5); }
    .strip { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .filters { margin-top: var(--space-3); }
    .stack { display: grid; gap: var(--space-2-5); justify-items: start; }
    .owner-row, .skel { display: flex; align-items: center; gap: var(--space-2-5); margin-top: var(--space-3); }
    .owner-photo { width: 40px; height: 40px; border-radius: var(--radius-pill); object-fit: cover; }
    .avatar-skel { width: 40px; flex: none; }
    .skel-copy { display: grid; gap: var(--space-2); flex: 1; min-width: 0; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class ShowcaseSurfaceScreen {
  private readonly toasts = inject(SfToastService);
  private timer = 0;

  protected readonly owner = SHOWCASE_PEOPLE[0];
  protected readonly portrait = PORTRAIT;
  protected readonly queues = QUEUES;
  protected readonly tags = TAGS;
  protected readonly queue = signal<string>('all');
  protected readonly tag = signal<readonly string[]>(['cover']);
  protected readonly loading = signal(true);
  protected readonly queueCount = computed(() => this.queues.find((item) => item.id === this.queue())?.count ?? 0);
  protected readonly tagLabel = computed(() => {
    const key = this.tag()[0];
    return this.tags.find((chip) => chip.value === key)?.text ?? 'ยังไม่เลือก';
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected reveal(): void {
    this.loading.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.loading.set(false);
      this.toasts.info(`ยอดในคิวนี้คือ ${this.queueCount()} รายการ`);
    }, 650);
  }

  protected pingOwner(): void {
    this.toasts.success(`แจ้ง${this.owner.name}ให้ส่งรูปหน้าปกของคำขอ R-204`);
  }
}
