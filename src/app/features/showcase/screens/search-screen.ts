import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  SearchChipsComponent,
  SearchContactsComponent,
  SearchGroupedComponent,
  SearchHistoryComponent,
  SearchStatusComponent,
  type SearchItem,
  type SearchPerson,
} from '../../../shared/ui';
import { SEARCH_PEOPLE, buildSearchItems, buildSuggestions, searchChips } from '../search.data';
import { ShowcaseCaseComponent, type ShowcaseCase } from '../shared/showcase-case';

const CASES: readonly ShowcaseCase[] = [
  {
    id: 'grouped',
    title: 'ค้นหาแยกหมวดพร้อมไฮไลต์คำ',
    description: 'ผลลัพธ์จัดตามหมวด ตัวอักษรที่ตรงถูกไฮไลต์ ช่องว่างแสดงรายการที่ใช้บ่อย ใช้ลูกศรเลื่อนข้ามหมวดได้',
    snippet: `<app-search-grouped [items]="items" [suggestions]="frequent" (picked)="open($event)" />`,
  },
  {
    id: 'status',
    title: 'ค้นหาพร้อมสถานะไม่พบผลลัพธ์',
    description: 'รายการแบบเรียบ ถ้าไม่มีคำที่ตรง จะแสดงแผงสถานะพร้อมปุ่มล้างคำค้น ลองพิมพ์ "zzz"',
    snippet: `<app-search-status [items]="items" emptyTitle="ไม่พบผลลัพธ์" (picked)="open($event)" />`,
  },
  {
    id: 'history',
    title: 'ค้นหาพร้อมประวัติล่าสุด',
    description: 'โฟกัสช่องว่างเพื่อดูคำค้นล่าสุด ลบทีละรายการ (Shift+Delete) หรือล้างทั้งหมด เก็บไว้ในเครื่องหลังรีเฟรช',
    snippet: `<app-search-history scope="demo" [items]="items" (submitted)="run($event)" (picked)="open($event)" />`,
  },
  {
    id: 'contacts',
    title: 'ค้นหารายชื่อผู้ติดต่อ',
    description: 'ค้นจากชื่อหรือตำแหน่ง ผลลัพธ์เป็นรายชื่อพร้อมอวาตาร์',
    snippet: `<app-search-contacts [people]="people" (picked)="call($event)" />`,
  },
  {
    id: 'chips',
    title: 'ค้นหาพร้อมชิปตัวกรอง',
    description: 'เลือกชิปเพื่อจำกัดชนิดผลลัพธ์ทันที แม้ยังไม่พิมพ์คำค้น',
    snippet: `<app-search-chips [items]="items" [chips]="chips" (picked)="open($event)" (chipChange)="log($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-search-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ShowcaseCaseComponent, 
    SearchGroupedComponent,
    SearchStatusComponent,
    SearchHistoryComponent,
    SearchContactsComponent,
    SearchChipsComponent,
  ],
  template: `
    <div class="ui-stack sr-gallery">
      <p class="ui-lead">
        ช่องค้นหา 5 แบบจาก <code>shared/ui/search</code> ทุกแบบใช้ป๊อปอัปเดียวกัน (ARIA combobox) ส่งรายการเข้าทาง input และรับผลทาง output
      </p>
      @for (c of cases; track c.id) {
        <app-showcase-case [case]="c" [lastEvent]="events()[c.id]">
          <div class="sr-demo">
            @switch (c.id) {
              @case ('grouped') {
                <app-search-grouped
                  [items]="items()"
                  [suggestions]="frequent()"
                  (picked)="onPicked(c.id, $event)"
                  (submitted)="log(c.id, 'ค้นหา › ' + $event)"
                />
              }
              @case ('status') {
                <app-search-status
                  [items]="pages()"
                  (picked)="onPicked(c.id, $event)"
                  (submitted)="log(c.id, 'ค้นหา › ' + $event)"
                />
              }
              @case ('history') {
                <app-search-history
                  scope="showcase"
                  [items]="items()"
                  (picked)="onPicked(c.id, $event)"
                  (submitted)="log(c.id, 'ค้นหา › ' + $event)"
                  (historyChange)="log(c.id, 'ประวัติ › ' + $event.length + ' รายการ')"
                />
              }
              @case ('contacts') {
                <app-search-contacts [people]="people" (picked)="onPerson(c.id, $event)" />
              }
              @case ('chips') {
                <app-search-chips
                  [items]="items()"
                  [chips]="chips()"
                  (picked)="onPicked(c.id, $event)"
                  (chipChange)="log(c.id, 'ชิป › ' + $event)"
                />
              }
            }
          </div>
        </app-showcase-case>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sr-gallery { --ui-gap: var(--space-6); }
    .sr-demo { max-width: 36rem; min-width: 0; padding-bottom: var(--space-1); }
  `,
})
export class ShowcaseSearchScreen {
  protected readonly cases = CASES;
  protected readonly people: readonly SearchPerson[] = SEARCH_PEOPLE;

  protected readonly items = computed(() => buildSearchItems());
  protected readonly pages = computed(() => this.items().filter((item) => item.tags?.includes('pages')));
  protected readonly frequent = computed(() => buildSuggestions(this.items()));
  protected readonly chips = computed(() => searchChips());
  protected readonly events = signal<Record<string, string>>({});

  protected onPicked(caseId: string, item: SearchItem): void {
    this.log(caseId, `เลือก › ${item.label}`);
  }

  protected onPerson(caseId: string, person: SearchPerson): void {
    this.log(caseId, `เลือก › ${person.name}`);
  }

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}
