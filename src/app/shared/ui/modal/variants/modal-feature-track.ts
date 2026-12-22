import { ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfSwitchComponent } from '../../../sf/sf-switch/sf-switch';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { ModalActionsComponent } from '../modal-actions';
import { ModalGroupComponent, ModalRowComponent } from '../modal-group';
import { requiredError } from '../modal-model';
import { MODAL_PEOPLE, MODAL_PRIORITIES } from '../modal-samples';
import { ModalComponent } from '../modal';

export interface TrackFilter {
  id: number;
  field: string;
  value: string;
}

export interface FeatureTrackValue {
  name: string;
  owner: string;
  priority: string;
  metric: string;
  target: string;
  filters: readonly TrackFilter[];
  alerts: boolean;
  start: Date | null;
}

const EMPTY: FeatureTrackValue = { name: '', owner: '', priority: 'normal', metric: 'adoption', target: '', filters: [], alerts: true, start: null };
const METRICS = [
  { id: 'adoption', text: 'อัตราการใช้งาน' },
  { id: 'retention', text: 'อัตราการกลับมาใช้' },
  { id: 'errors', text: 'จำนวนข้อผิดพลาด' },
];
const FILTER_FIELDS = [
  { id: 'plan', text: 'แพ็กเกจ' },
  { id: 'region', text: 'ภูมิภาค' },
  { id: 'role', text: 'บทบาท' },
];
const MAX_FILTERS = 4;

/** Track a new feature with grouping headers: a group title, then label-left rows. Filters can be added and removed. */
@Component({
  selector: 'app-modal-feature-track',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalGroupComponent, ModalRowComponent, SfTextboxComponent, SfDropdownComponent, SfDatepickerComponent, SfSwitchComponent, SfButtonComponent],
  template: `
    <app-modal #m [(open)]="open" title="ติดตามฟีเจอร์ใหม่" subtitle="กำหนดว่าจะวัดอะไร และแจ้งเตือนเมื่อไร" size="lg">
      @if (m.mounted()) {
        <div class="ft">
          <app-modal-group class="ui-rise" title="ฟีเจอร์" description="ข้อมูลพื้นฐานของสิ่งที่จะติดตาม">
            <app-modal-row label="ชื่อฟีเจอร์" [required]="true" [error]="shown().name">
              <app-sf-textbox [value]="value().name" placeholder="เช่น แดชบอร์ดใหม่" (valueChange)="patch({ name: $event })" />
            </app-modal-row>
            <app-modal-row label="ผู้รับผิดชอบ">
              <app-sf-dropdown [data]="people" [value]="value().owner" placeholder="เลือกผู้รับผิดชอบ" (valueChange)="patch({ owner: $event })" />
            </app-modal-row>
            <app-modal-row label="ความสำคัญ">
              <app-sf-dropdown [data]="priorities" [value]="value().priority" (valueChange)="patch({ priority: $event })" />
            </app-modal-row>
          </app-modal-group>
          <app-modal-group class="ui-rise" style="--i: 1" title="เกณฑ์ติดตาม" description="ตัวชี้วัดและกลุ่มผู้ใช้ที่นับ">
            <app-modal-row label="ตัวชี้วัด">
              <app-sf-dropdown [data]="metrics" [value]="value().metric" (valueChange)="patch({ metric: $event })" />
            </app-modal-row>
            <app-modal-row label="เป้าหมาย" hint="ตัวเลขเปอร์เซ็นต์" [error]="shown().target">
              <app-sf-textbox [value]="value().target" placeholder="เช่น 60" (valueChange)="patch({ target: $event })" />
            </app-modal-row>
            <app-modal-row label="เงื่อนไขกลุ่มผู้ใช้">
              <ul class="ft-filters" aria-label="เงื่อนไขกลุ่มผู้ใช้">
                @for (filter of value().filters; track filter.id) {
                  <li class="ft-filter ui-rise" animate.leave="ui-leave">
                    <app-sf-dropdown [data]="fields" [value]="filter.field" (valueChange)="setFilter(filter.id, { field: $event })" />
                    <app-sf-textbox [value]="filter.value" placeholder="ค่า" (valueChange)="setFilter(filter.id, { value: $event })" />
                    <app-sf-button variant="flat" cssClass="e-round e-small e-icon-btn" iconCss="e-icons e-close" ariaLabel="ลบเงื่อนไข" [stateMotion]="true" (clicked)="removeFilter(filter.id)" />
                  </li>
                }
              </ul>
              <div>
                <app-sf-button content="+ เพิ่มเงื่อนไข" variant="flat" [disabled]="value().filters.length >= maxFilters" [stateMotion]="true" (clicked)="addFilter()" />
              </div>
            </app-modal-row>
          </app-modal-group>
          <app-modal-group class="ui-rise" style="--i: 2" title="การทำงาน" description="เริ่มเมื่อไรและแจ้งอย่างไร">
            <app-modal-row label="เริ่มติดตาม">
              <app-sf-datepicker [value]="value().start" (valueChange)="patch({ start: $event })" />
            </app-modal-row>
            <app-modal-row label="แจ้งเตือนเมื่อต่ำกว่าเป้า">
              <app-sf-switch ariaLabel="แจ้งเตือนเมื่อต่ำกว่าเป้า" [checked]="value().alerts" (checkedChange)="patch({ alerts: $event })" />
            </app-modal-row>
          </app-modal-group>
        </div>
      }
      @if (m.mounted()) {
        <app-modal-actions footer submitLabel="เริ่มติดตาม" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .ft { display: grid; gap: 0; min-width: 0; }
    .ft-filters { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .ft-filters:empty { display: none; }
    .ft-filter { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: var(--space-2); align-items: center; }
  `,
})
export class ModalFeatureTrackComponent {
  readonly open = model(false);
  readonly saved = output<FeatureTrackValue>();

  protected readonly people = MODAL_PEOPLE;
  protected readonly priorities = MODAL_PRIORITIES;
  protected readonly metrics = METRICS;
  protected readonly fields = FILTER_FIELDS;
  protected readonly maxFilters = MAX_FILTERS;

  protected readonly value = signal<FeatureTrackValue>({ ...EMPTY });
  protected readonly attempted = signal(false);
  private nextFilterId = 1;

  private readonly errors = computed(() => {
    localeSignal();
    const current = this.value();
    const target = current.target.trim();
    return {
      name: requiredError(current.name, t('modalFieldRequired')),
      target: target && !(Number(target) >= 0 && Number(target) <= 100) ? 'กรอกตัวเลข 0 ถึง 100' : '',
    };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { name: '', target: '' }));

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.value.set({ ...EMPTY });
          this.attempted.set(false);
        });
      }
    });
  }

  protected patch(change: Partial<FeatureTrackValue>): void {
    this.value.update((current) => ({ ...current, ...change }));
  }

  protected addFilter(): void {
    if (this.value().filters.length >= MAX_FILTERS) return;
    this.patch({ filters: [...this.value().filters, { id: this.nextFilterId++, field: 'plan', value: '' }] });
  }

  protected setFilter(id: number, change: Partial<TrackFilter>): void {
    this.patch({ filters: this.value().filters.map((filter) => (filter.id === id ? { ...filter, ...change } : filter)) });
  }

  protected removeFilter(id: number): void {
    this.patch({ filters: this.value().filters.filter((filter) => filter.id !== id) });
  }

  protected submit(frame: ModalComponent): void {
    this.attempted.set(true);
    if (this.errors().name || this.errors().target) {
      frame.reject();
      return;
    }
    this.saved.emit(this.value());
    frame.close();
  }
}
