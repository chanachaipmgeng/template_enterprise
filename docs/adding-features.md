# เพิ่มฟีเจอร์ในเทมเพลต

ใช้เอกสารนี้เมื่อเพิ่มหน้า รายการ หรือตัวห่อ Syncfusion โดยไม่ทำให้โครงเชลล์เพี้ยน

## หน้าใหม่

1. สร้าง `src/app/features/<name>/` มีอย่างน้อยหน้า, `routes.ts`, และ `api.ts` ถ้ามีข้อมูล
2. ลงทะเบียนใน `src/app/app.routes.ts` ด้วย `loadChildren` ใต้เชลล์
3. เพิ่มเมนูใน `src/app/core/navigation.ts` ถ้าผู้ใช้ต้องเปิดจากแถบข้าง
4. ถ้าจำกัดบทบาท ใส่ `roleGuard` ใน `routes.ts` และ `roles` ในเมนู
5. ใช้ `PageWorkspace` + `PageHead` + `PageStatus`
6. ข้อความที่ต้องสลับภาษาให้ใส่คีย์ใน `src/app/core/i18n/th.ts` และ `en.ts` ทั้งสองไฟล์ (สเปก `i18n.spec.ts` เช็กว่าคีย์และ `{ตัวแทน}` ตรงกัน)

ตัวอย่างเส้นทางจำกัดสิทธิ์อยู่ที่ `src/app/features/settings/routes.ts`

## หน้ารายการฝั่งเซิร์ฟเวอร์

ทำตามหน้า `records`:

- store ใช้ `ListStore` จาก `src/app/core/list-store.ts` ถือ `ListQuery` และรับฟังก์ชันโหลดที่เรียก `api.list(query)`
- กริดเปิด `serverPaging: true` และส่ง `totalCount` กับ `page`
- รับ `stateChange` แล้วเรียก `applyGridState`
- ส่งออก CSV ผ่าน `exportCsv` ซึ่งใส่ UTF-8 BOM
- ลบรายการผ่าน `ConfirmService.ask()` ก่อนลบจริง
- ซ่อนปุ่มสร้าง/ลบด้วย `*appHasRole`
- ส่วนหัวใช้ `app-header-crumb-actions` จาก `shared/ui/page-header` และตัวกรองใช้ `FilterFieldDef` กับ `app-filter-fields` (ค้นหาและสถานะ) ไม่เขียนแผงตัวกรองเอง

แคตตาล็อกยังใช้กริดโหมดลูกข่ายได้ ไม่ต้องเปิด `serverPaging` ทุกตาราง ปิดแคตตาล็อกทั้งก้อนด้วย `environment.showCatalog = false` ในไฟล์สภาพแวดล้อม ทั้งไฟล์พัฒนาและไฟล์ผลิต แล้วแคตตาล็อกจะหายจากเมนู พาเลตคำสั่ง และเส้นทาง จอตัวอย่างยังเปิดอยู่

## ตัวห่อ Syncfusion ใหม่

ทำตาม `src/app/shared/sf/README.md`

- ไฟล์ `src/app/shared/sf/sf-<name>/sf-<name>.ts`
- selector `app-sf-<name>`
- standalone + OnPush + `input()` / `output()`
- มี `options` สำหรับส่งค่าต่อโดยไม่แยกสาขาตัวห่อ
- ลงทะเบียนในแคตตาล็อกที่ไฟล์กลุ่มใน `src/app/features/catalog/registry/` (ตัวโหลดเดโมอยู่ที่ `registry/loaders.ts`)
- ส่งออกจาก `shared/sf/index.ts` แล้วรัน `npm run catalog-coverage`
- ตัวช่วยตัวเลือกใช้จาก `sf-options.ts` ไม่สร้างไฟล์ใหม่
- ใส่ข้อความไทยของแพ็กเกจใน `src/app/core/syncfusion-th.ts`

หน้าธุรกิจเรียกตัวห่อ แคตตาล็อกและ showcase เท่านั้นที่ประเมินของใหม่โดยตรงได้

## จอตัวอย่างใหม่

เพิ่มที่ทะเบียนจุดเดียว อย่าไล่แก้ `@switch` ในหน้า

1. ใส่แถวใน `SHOWCASE_DEMOS` ที่ `src/app/features/showcase/demos.ts` พร้อม `group` เป็น `recipes` (สูตรหน้าที่ประกอบจากบล็อกกลาง), `kits` (ทดลองตัวห่อ Syncfusion), `blocks` หรือ `ai`
2. ส่งออกหน้าจอจาก `src/app/features/showcase/screens/index.ts`
3. เพิ่มตัวโหลดใน `src/app/features/showcase/screens/loaders.ts`
4. รัน `npm run showcase-coverage` ให้ทุก id มีกลุ่ม ตัวโหลด และ export และไม่ชนรหัสแคตตาล็อก

แถบข้างของ `/showcase` อ่านกลุ่มจากรายการนี้ และกรองด้วย `?group=` เหมือนแคตตาล็อก ชั้น 2 ของเมนูซ้อนแสดงกลุ่ม ไม่ใช่ทุกจอ ป้ายเดโม่ยังเป็นภาษาไทย ส่วนชื่อกลุ่มและช่องค้นหาใส่ทั้ง `th` และ `en` สูตรหน้าใหม่ให้ประกอบจากบล็อกใน `shared/ui` อย่าเขียนชิ้นส่วนซ้ำ และอย่าเพิ่มโฟลเดอร์ widgets

## ส่วนหัวหน้า (page headers)

หน้าที่ต้องมีแท็บ ตัวกรอง เส้นทาง หรือปุ่มลัดเหนือเนื้อหา ให้เลือกแบบจาก `src/app/shared/ui/page-header` แทนการเขียนแถบเอง ดูทุกแบบพร้อมตัวอย่างโค้ดที่ `/showcase/headers`

| ต้องการ | ใช้ |
| --- | --- |
| ชื่อ ปุ่ม และแท็บ | `app-header-tabs-nav`, `app-header-section`, `app-header-profile-tabs` |
| แท็บ ค้นหา ตัวกรอง ชิป | `app-header-tabs-search`, `app-header-tabs-choices`, `app-header-tabs-refine` |
| เส้นทางหน้า | `app-header-crumb-collab`, `app-header-crumb-status`, `app-header-crumb-filter`, `app-header-crumb-actions`, `app-header-crumb-tabs` |
| ช่วงวันที่หรือตัวกรองแบบเลือก | `app-header-date-filters`, `app-header-nav-reset` |

- ส่วนหัวไม่เรียกบริการเอง: รับข้อมูลทาง input (`tabs`, `crumbs`, `actions`, `filters`) และแจ้งผลทาง output (`(action)`, `(searched)`, `(filtersReset)`) หรือโมเดลสองทาง (`[(tab)]`, `[(search)]`, `[(choice)]`, `[(range)]`)
- ปุ่มนิยามด้วย `HeaderAction` (`kind: 'button' | 'split' | 'menu'`) และทุกปุ่มส่งเหตุการณ์ผ่าน `(action)` เป็น `{ id, itemId? }`
- ปุ่มไอคอนล้วนต้องใส่ `ariaLabel`
- ชิ้นส่วนย่อย (`app-header-tabs`, `app-header-actions`, `app-header-search`, `app-header-crumbs`, `app-header-filter-bar`) ใช้ประกอบแบบใหม่ได้ ส่วนตรรกะล้วนอยู่ใน `header-model.ts` (`nextTabIndex`, `resolveRangePreset`, `activeFilterCount`)
- วางไว้ในช่อง `head` ของ `PageWorkspace` แทน `app-page-head` หรือวางเหนือ `app-sf-grid` ได้ตรง ๆ

```html
<app-page-workspace>
  <div head>
    <app-header-tabs-search
      [tabs]="tabs"
      [(tab)]="tab"
      [(search)]="query"
      [actions]="[filter]"
      (searched)="reload($event)"
      (action)="onAction($event)"
    />
  </div>
  <div main><!-- grid --></div>
</app-page-workspace>
```

## ช่องค้นหาแบบมีรายการผลลัพธ์ (search)

ช่องค้นหาที่เปิดรายการผลลัพธ์ใต้ช่อง ใช้ `src/app/shared/ui/search` ดูทุกแบบที่ `/showcase/search` ส่วนช่องค้นหาในหัวตาราง (กรองรายการในหน้า) ยังใช้ `app-header-search`

| ต้องการ | ใช้ |
| --- | --- |
| ผลลัพธ์แยกหมวด ไฮไลต์คำ รายการที่ใช้บ่อย | `app-search-grouped` |
| แผงสถานะเมื่อไม่พบผลลัพธ์ | `app-search-status` |
| ประวัติคำค้นล่าสุด (เก็บใน `localStorage` คีย์ `es-search-history-<scope>`) | `app-search-history` |
| ค้นรายชื่อคน พร้อมอวาตาร์ | `app-search-contacts` |
| ชิปตัวกรองชนิดผลลัพธ์ใต้ช่อง | `app-search-chips` |

- ทุกแบบรับ `items` (`SearchItem`: `label`, `subtitle`, `group`, `iconCss` หรือ `personName`, `tags`) กรองเองด้วย `filterSearch` แล้วแจ้งผลทาง `(picked)`, `(submitted)`, `(searched)`
- ใช้ป๊อปอัปเดียวกัน `app-search-popup` (ARIA combobox: โฟกัสอยู่ที่ช่อง ลูกศรเลื่อนแถว Enter เลือก Esc ปิด) ถ้าต้องการแบบใหม่ ให้ส่ง `options` ที่กรองแล้ว และใส่ `headerTpl`, `emptyTpl`, `footerTpl`, `actionTpl` ตามต้องการ
- ตรรกะล้วน (`filterSearch`, `groupSearch`, `highlightParts`, `pushHistory`) อยู่ใน `search-model.ts` ไฮไลต์ใช้ส่วนข้อความ ไม่ใช้ `innerHTML`

```html
<app-search-grouped [items]="items" [suggestions]="frequent" (picked)="open($event)" />
```

## การแบ่งหน้า (pagination)

ใช้ `app-pagination` จาก `src/app/shared/ui/pagination` ดูตัวอย่างที่ `/showcase/pagination` ส่วนตารางที่ใช้ `app-sf-grid` ยังใช้ตัวแบ่งหน้าในตาราง

```html
<app-pagination [total]="total()" [(page)]="page" [(pageSize)]="size" />
```

- `page` เริ่มที่ 1 `pageSize` ปรับได้จากเมนู (`pageSizes` เริ่มต้น 10, 20, 50, 100) เมื่อเปลี่ยนจำนวนต่อหน้า หน้าจะคำนวณใหม่ให้รายการแรกที่เห็นยังอยู่ในหน้า
- `shape="rounded"` (ค่าเริ่มต้น) เลือกหน้าด้วยวงกลมที่เลื่อนตาม `shape="square"` เป็นสี่เหลี่ยมมน
- ถ้าจำนวนรายการลดลงจนหน้าปัจจุบันเกิน `page` จะถูกดึงกลับมาอยู่ในช่วง
- ตรรกะล้วน (`pageCount`, `pageWindow`, `jumpTarget`, `pageAfterSizeChange`) อยู่ใน `pagination-model.ts`
- ใช้กับรายการฝั่งเซิร์ฟเวอร์ได้ด้วยการส่ง `total` จาก `ListPage` แล้วฟัง `page` และ `pageSize` เพื่อตั้ง `ListQuery`

## คะแนนและรีวิว (rating)

ชิ้นส่วนอยู่ใน `src/app/shared/ui/rating` ดูทุกแบบที่ `/showcase/reviews` สร้างเองบนปุ่มและ SVG ไม่ได้ใช้ `app-sf-rating`

```html
<app-rating-stars [(value)]="stars" size="lg" />
<app-rating-summary [counts]="[182, 64, 21, 8, 5]" />
<app-rating-feedback kind="emoji" (submitted)="send($event)" />
```

- ชิ้นส่วนเล็ก: `app-rating-stars` (อ่านอย่างเดียวแสดงดาวครึ่งได้ หรือโต้ตอบด้วยเมาส์และลูกศร) `app-rating-choice` (หน้าตาหรือเลข 1-5) `app-rating-bars` (แท่งคะแนน) `app-rating-thumbs` (ถูกใจ/ไม่ถูกใจ)
- บล็อกประกอบ: `app-rating-summary` (ส่ง `counts` เรียง 5 ดาวก่อน ค่าเฉลี่ยกับยอดรวมคำนวณให้) `app-rating-review` `app-rating-feedback` (มี `reset()`) `app-rating-categories`
- ข้อความทุกอย่างอยู่ในคีย์ `rating*` ของ `core/i18n` (ไทยและอังกฤษ)
- ตรรกะล้วน (`starFills`, `averageOf`, `breakdownOf`, `scoreTone`) อยู่ใน `rating-model.ts`
- แท่งขยายครั้งเดียวตอนแสดงครั้งแรก ระยะเวลาอิงตัวแปร `--ui-dur` จึงหยุดเองเมื่อผู้ใช้ลดการเคลื่อนไหว

## บล็อกกราฟ (chart blocks)

ชิ้นส่วนอยู่ใน `src/app/shared/ui/chart` ดูทุกแบบที่ `/showcase/chart-blocks` กราฟวาดด้วย `app-sf-chart` ห่อด้วยการ์ดของเรา

```html
<app-chart-revenue-bar title="รายได้" [rows]="rows" currentLabel="สัปดาห์นี้" previousLabel="สัปดาห์ก่อน" />
<app-chart-dual-axis title="รายได้กับกำไร" barLabel="รายได้" lineLabel="กำไร" [filters]="years" [rows]="rowsByYear" />
```

- โครง: `app-chart-card` (หัวข้อ ตัวเลขหลัก ป้ายเปลี่ยนแปลง ช่องตัวกรองกับปุ่มเมนู) `app-chart-legend` (กดซ่อนชุดข้อมูล ผูก `[(hidden)]`) `app-chart-segmented` (สวิตช์ช่วงเวลา)
- บล็อก: `app-chart-revenue-bar` `app-chart-expense-split` (แท่งซ้อนกับโดนัท) `app-chart-activity-bar` `app-chart-dual-axis` `app-chart-trend-line` `app-chart-area-gradient` `app-chart-scatter-cluster`
- แต่ละบล็อกรับข้อมูลทาง `input` และประกาศ `providers` ของชนิดกราฟที่ใช้เอง (`SF_CHART_STACK_PROVIDERS`, `SF_CHART_PIE_PROVIDERS`, `SF_CHART_SCATTER_PROVIDERS`) ถ้าสร้างบล็อกใหม่ที่ใช้ชนิดอื่น ให้เพิ่ม providers ในบล็อกนั้น
- ซ่อนชุดข้อมูลด้วยการตัดออกจากรายการ `series` แทนการตั้ง `visible: false` เพราะ Syncfusion เกิดข้อผิดพลาดเมื่อสลับ `visible` บนกราฟแท่งซ้อน
- `app-sf-chart` รับ `animation`, `yAxisName`, `border` ต่อชุดข้อมูล และ `options.axes` สำหรับแกนรอง (`opposedPosition: true`) การวาดเข้าปิดเองเมื่อผู้ใช้ลดการเคลื่อนไหว
- สีของกราฟมาจาก `chartPalette(isDark)` ในตัวห่อ ส่วนจุดสีในคำอธิบายใช้สีชุดเดียวกัน
- ตรรกะล้วน (`deltaOf`, `formatMoney`, `formatCompact`, `shareOf`) อยู่ใน `chart-model.ts`

## บล็อกปฏิทิน (calendar blocks)

ชิ้นส่วนอยู่ใน `src/app/shared/ui/calendar` ดูทุกแบบที่ `/showcase/calendar-blocks` ตารางเดือนใช้ `app-sf-calendar` และแต่งผิวใน `src/styles/sf/_calendar.scss`

```html
<app-calendar-quick-view title="ตารางนัดหมาย" [events]="events" [(selected)]="day" />
<app-calendar-todo-list title="งานของฉัน" [(tasks)]="tasks" (taskAdd)="onAdd($event)" />
```

- บล็อก: `app-calendar-quick-view` (ตารางนัดพร้อมผู้ร่วมประชุม) `app-calendar-meeting-list` (เวลา ความยาว ป้ายออนไลน์ ปุ่มเข้าร่วม) `app-calendar-todo-list` (ติ๊กงาน ขีดฆ่า แถบความคืบหน้า เพิ่มงาน) `app-calendar-leave-timeline` (ไทม์ไลน์การลาแยกเดือนและสถานะ)
- โครง: `app-calendar-card` (หัวข้อกับสองคอลัมน์ที่พับเป็นคอลัมน์เดียวเมื่อแคบ) `app-calendar-panel` (ตารางเดือนพร้อมจุดบอกวันที่มีรายการ ส่งเซ็ตจาก `eventDays`) `app-calendar-day-list` (หัวข้อวัน จำนวนรายการ ข้อความว่าง)
- วันที่มีรายการได้คลาส `cal-has-event` จาก `renderDayCell` ตารางจะสร้างใหม่เมื่อเซ็ตวันที่เปลี่ยน เพราะ Syncfusion อ่านเซลล์ตอนวาดเท่านั้น
- แถวรายการใช้ `ui-rise` กับ `[style.--i]="index"` เพื่อไล่เข้าทีละแถว เมื่อเปลี่ยนวัน แถวใหม่จึงเล่นอีกครั้ง
- ข้อความอยู่ในคีย์ `cal*` ของ `core/i18n` ตรรกะล้วน (`eventsOn`, `eventDays`, `groupByMonth`, `taskProgress`) อยู่ใน `calendar-model.ts`

## บล็อกตาราง (grid blocks)

ชิ้นส่วนอยู่ใน `src/app/shared/ui/grid-blocks` ดูทุกแบบที่ `/showcase/grid-blocks` ทุกบล็อกใช้ `app-sf-grid` และรับข้อมูลทาง `input`

```html
<app-grid-leads title="ลูกค้าเป้าหมาย" [rows]="leads" [bulkActions]="actions" (bulk)="onBulk($event)" />
<app-grid-invoices title="ใบแจ้งหนี้" [rows]="invoices" (action)="onInvoice($event)" />
```

- บล็อก: `app-grid-leads` (ติ๊กหลายแถว แถบทำพร้อมกัน) `app-grid-tickets` (ชิปกรองสถานะ) `app-grid-invoices` (การ์ดสรุปยอดนับขึ้น ยอดรวมท้ายตาราง ปุ่มดูและพิมพ์) `app-grid-assets` (แก้ไขในฟอร์มเล็ก ลบผ่าน `ConfirmService`) `app-grid-sales-performance` (อันดับ แถบเทียบเป้า คะแนนสีตามระดับ) `app-grid-permissions` (จัดกลุ่มตามหมวด ปุ่มสิทธิ์ต่อบทบาท)
- ชิ้นส่วนร่วม: `app-grid-block` (การ์ด ช่อง `[blockSummary]` `[blockToolbar]`) `app-grid-person` `app-grid-row-actions` `app-grid-check-cell` `app-grid-selection-bar`
- ผิวตารางทุกหน้ามาจาก `src/styles/sf/_grid.scss` แถวไล่เข้าทีละแถวและแถบความคืบหน้ายืดออกเอง ปิดเมื่อลดการเคลื่อนไหว แถวไม่เล่นซ้ำเมื่อเลือกหรือชี้ ปิดได้ด้วย `options.motion: 'none'` เฉพาะการเข้าของตัวตาราง
- `app-sf-grid` มี output `selectionChange` (ทุกแถวที่เลือก รวมเลือกทั้งหมด) และเมธอด `clearSelection()` และส่ง `column` ให้แม่แบบเซลล์ จึงใช้แม่แบบเดียวกับหลายคอลัมน์ที่ตั้ง `templateKey` ซ้ำกันได้
- ใช้ `code` เป็นฟิลด์รหัสที่แสดง ไม่ใช้ `id`
- ข้อความอยู่ในคีย์ `grid*` ของ `core/i18n` ตรรกะล้วน (`invoiceTotals`, `withRank`, `permissionRows`, `togglePermission`) อยู่ใน `grid-model.ts`

### บล็อกสถิติ

การ์ดตัวเลขอยู่ใน `src/app/shared/ui/stat` ดูทุกแบบที่ `/showcase/stat-blocks` ใช้ `changeOf(ปัจจุบัน, ก่อนหน้า)` สร้างค่าเปลี่ยนแปลง แล้วส่งเข้า `[change]` ของ `app-stat-card` ตัวเลขที่ลดลงเป็นข่าวดี เช่น ค่าใช้จ่าย ตั้ง `invertTone` หน้า `/home` ใช้ `app-stat-grid` กับ `app-stat-spark`

### บล็อกแจ้งเตือน

อยู่ใน `src/app/shared/ui/notification` ดูทุกแบบที่ `/showcase/notification-blocks` แผงและแถบข้างรับรายการ `NotificationItem[]` ทาง `input` และส่งเหตุการณ์ออกทาง `output` จะเพิ่มการแจ้งเตือนจากโค้ดให้ใช้ `ShellNotice` (ขึ้นโทสต์และเก็บเข้ากระดิ่ง) หรือ `NotificationCenter.add()` (เก็บเข้ากระดิ่งอย่างเดียว)

### บล็อกตัวกรอง

อยู่ใน `src/app/shared/ui/filter` ดูทุกแบบที่ `/showcase/filter-blocks` ทุกแบบประกอบจากช่องกรอง `app-filter-fields` ที่ถูกนิยามด้วย `FilterFieldDef` (ชนิด `select` `tags` `checks` `radio` `switch` `range` `date` `search`) แล้วใส่ในกรอบ `app-filter-frame` บล็อกเก็บค่าร่างเอง แก้ได้จนกดใช้ตัวกรอง แล้วส่งออกทาง `applied` เป็น `FilterValues` (คีย์คือ `id` ของช่อง) ใช้ `summarizeFilter(fields, values)` ทำข้อความสรุป ส่วนบล็อกที่ไม่มีปุ่มท้ายแผง (`app-filter-panel-accordion`) ส่งค่าทันทีทาง `changed` ตัวเลขผลลัพธ์ของ `app-filter-panel-chips` ให้หน้าที่เรียกคำนวณแล้วส่งเข้า `[resultCount]`

```html
<app-filter-panel-basic [fields]="fields" (applied)="onApply($event)" (closed)="close()" />
<app-filter-panel-chips [fields]="jobFields" [resultCount]="count()" (changed)="recount($event)" (applied)="onApply($event)" />
```

### บล็อกรายการ

อยู่ใน `src/app/shared/ui/list` ดูทุกแบบที่ `/showcase/list-blocks` ประกอบจาก `app-list` กับ `app-list-row` (แถวมีช่องติ๊ก ดาว อวาตาร์ ปุ่มตอบกลับ จำนวนที่ยังไม่อ่าน ตะกร้าสินค้า ค้นหาแล้วเลือก หรือจัดลำดับ) แถวเลือกมีแถบหน้าแถว ยังไม่อ่านเป็นตัวหนาพร้อมจุด การจัดลำดับด้วยการลากต้องมีทางคีย์บอร์ดและปุ่มสำหรับจอสัมผัสคู่กันเสมอ รายการข้อมูลธรรมดายังใช้ `app-sf-listview`

### บล็อกไทล์

อยู่ใน `src/app/shared/ui/tile` ดูทุกแบบที่ `/showcase/tile-blocks` (ตั๋วงานที่แก้ในไทล์ได้ สินค้าพร้อมใส่ตะกร้า ธุรกรรม จองรถโดยสาร ค้นหางานแบบโหลดเพิ่ม) ประกอบจาก `app-tile` กับ `app-tile-grid` และ `app-tile-toolbar` ตัวเลือกในไทล์ใช้ `app-tile-select` (select เนทีฟ) ป้ายสถานะต้องมีตัวอักษรกำกับ ไม่ใช้รูปจากภายนอก และปุ่มลบส่ง `removeRequested` ให้หน้าถามยืนยันผ่าน `ConfirmService`

### บล็อกการ์ดเนื้อหา

อยู่ใน `src/app/shared/ui/content-card` ดูทุกแบบที่ `/showcase/card-blocks` (บทความ สถานที่ ผู้เขียน ข้อดีพร้อมปุ่ม คะแนนรีวิว ภาพแยกซ้ายขวา) ประกอบจาก `app-content-card` กับ `app-card-media` `app-card-author` `app-card-avatars` `app-card-benefits` และ `app-card-link` ภาพปกเป็นแผ่นสีกับไอคอน ปุ่มทุกปุ่มส่งเหตุการณ์กลับให้หน้า วาง `ui-rise` ที่ตัวห่อการ์ดและ `ui-lift` ที่พื้นผิวด้านใน ส่วน `app-section-card` ใช้กับแผงแดชบอร์ด และ `app-profile-card` ใช้กับข้อมูลบุคคล

### บล็อกกล่องโต้ตอบ (modal blocks)

อยู่ใน `src/app/shared/ui/modal` ดูทุกแบบที่ `/showcase/modal-blocks` กรอบ `app-modal` ห่อ `app-sf-dialog` (ไม่ใช้ `<dialog>` เนทีฟ เพราะรายการเลือกและปฏิทินของ Syncfusion จะไปอยู่หลังกล่อง) รับ `[(open)]` `title` `subtitle` และ `size` (`sm` `md` `lg` `xl`) ท้ายกล่องวาง `app-modal-actions` ด้วย `footer`

```html
<app-modal #m [(open)]="open" title="เพิ่มรายการ" size="sm">
  @if (m.mounted()) {
    <app-modal-form>...</app-modal-form>
  }
  @if (m.mounted()) {
    <app-modal-actions footer (cancelled)="m.close()" (submitted)="save(m)" />
  }
</app-modal>
```

- เนื้อหาสร้างเมื่อเปิดครั้งแรกผ่าน `m.mounted()` และเริ่มใหม่ทุกครั้งที่เปิด แต่ละแบบรีเซ็ตสัญญาณของตัวเองเมื่อ `open()` เป็นจริง
- ส่งไม่ผ่านให้เรียก `m.reject()` (สั่น `ui-shake` แล้วโฟกัสช่องแรกที่ผิด)
- การกระทำที่ทำลายข้อมูล (เช่น ออกจากระบบ) ถามผ่าน `ConfirmService`
- แบบที่ผูกกับระบบจริง: `app-modal-account` (บัญชีของฉัน ผูก `SessionService.rename` `ThemeService` `PreferencesService`) และ `app-modal-feedback` เปิดจากเมนูผู้ใช้ใน `app-shell` ส่วนฟอร์มสร้างรายการใน `records` ก็ใช้ `app-modal`
- ตัวช่วยบริสุทธิ์ (ตรวจอีเมล รวมยอด กรองสมาชิก ติ๊กทั้งหมด) อยู่ใน `modal-model.ts` พร้อมสเปก ข้อความอยู่ในคีย์ `modal*` ของ `core/i18n`
- จอแคบ (≤640px) กล่องเป็นแผ่นล่าง โหมดลดการเคลื่อนไหวปิดแอนิเมชันเข้าออกให้เอง

### บล็อกคำถามที่พบบ่อย (FAQ blocks)

อยู่ใน `src/app/shared/ui/faq` ดูทุกแบบที่ `/showcase/faq-blocks` ทุกแบบรับ `FaqItem[]` (`id` `question` `answer` `category` `tags`) ทาง `input` ประกอบจากรายการอะคอร์เดียน `app-faq-list` (ตัวต่อข้อคือ `app-faq-item`) ช่องค้นหา `app-faq-search` ชิปแท็ก `app-faq-tags` แถวโหวต `app-faq-vote` และคำตอบของผู้ช่วย `app-faq-ai-answer`

```html
<app-faq-search-tags [items]="faq" (filtered)="onFiltered($event)" />
<app-faq-ai-ask [items]="faq" (asked)="onAsked($event)" />
<app-faq-support [items]="faq" (voted)="onVote($event)" (contactRequested)="openContact()" />
```

- `app-faq-list` ถือ `[(openIds)]` ตั้ง `multi` ให้เปิดค้างหลายข้อ ตั้ง `numbered` ใส่เลขหน้าข้อ `votable` เพิ่มแถวโหวต และ `columns="2"` แบ่งสองคอลัมน์บนจอกว้าง ลูกศรขึ้นลง Home และ End เลื่อนระหว่างคำถาม
- คำตอบที่ปิดเป็น `inert` จึงไม่รับโฟกัส ส่วนข้อที่ตัวกรองตัดออกใช้ `animate.leave="ui-leave"`
- ตัวช่วยบริสุทธิ์ใน `faq-model.ts`: `filterFaq` กรองด้วยคำค้น แท็ก หมวด `tagCounts` `categoryCounts` นับ `faqHighlight` แบ่งข้อความเพื่อขีดคำค้น `rankFaq` จัดอันดับคำถามจากประโยคอิสระ และ `toggleOpenId`
- ผู้ช่วย AI จับคู่ในเครื่องด้วยคู่ตัวอักษร (`bigrams`) ไม่เรียกบริการภายนอก ถ้าต่อโมเดลจริง ให้คงสัญญา `answer` กับ `sources` ของ `app-faq-ai-answer` แล้วเปลี่ยนเฉพาะตัวหาคำตอบ
- ข้อความของส่วนประกอบอยู่ในคีย์ `faq*` ของ `core/i18n` ส่วนเนื้อหาคำถามมาจากหน้าที่เรียกใช้

### บล็อกอีเมล (Email blocks)

อยู่ใน `src/app/shared/ui/email` ดูทุกแบบที่ `/showcase/email-blocks` (ฟอร์มเปล่า ฟอร์มตอบกลับที่เติมค่า หน้าต่างข้อความใหม่ และกล่องจดหมาย) ประกอบจากช่องผู้รับแบบชิป `app-email-recipients` ไฟล์แนบ `app-email-attachments` และฟอร์ม `app-email-compose`

```html
<app-email-compose (sent)="onSent($event)" (discarded)="onDiscarded()" />
<app-email-compose [initial]="{ to: [m.fromEmail], subject: replySubject(m.subject), body: quoteHtml(m, '{name} เขียนว่า:') }" />
<app-email-compose-modal [(open)]="open" [initial]="draft()" (sent)="onSent($event)" />
<app-email-inbox [(messages)]="messages" (composeRequested)="openComposer($event)" />
```

- `app-email-compose` ส่ง `EmailDraft` ออกทาง `sent` (`from` `to` `cc` `bcc` `subject` `body` เป็น HTML จากตัวแก้ไข และ `attachments`) และส่ง `discarded` เมื่อทิ้งร่าง ค่าใน `initial` เริ่มฟอร์มใหม่จากค่านั้น `embedded` ตัดแผงและหัวข้อออกเมื่ออยู่ในกล่องโต้ตอบ
- ผู้ส่งมาจาก input `senders` (`{ id, text }` ตัวแรกเป็นค่าเริ่มต้น) ดูตัวอย่างที่ `EMAIL_SENDERS`
- ผู้รับกลายเป็นชิปเมื่อกด Enter คอมมา เซมิโคลอน วรรค หรือออกจากช่อง วางรายการยาวได้ ชิปที่ไม่ใช่อีเมลอยู่ต่อพร้อมคำว่า "อีเมลไม่ถูกต้อง" และกดส่งไม่ได้จนกว่าจะแก้หรือลบ
- ฟอร์มตรวจเมื่อกดส่ง (`validateDraft`) ถ้ามีช่องไม่ผ่านจะสั่นด้วย `ui-shake` แล้วย้ายโฟกัสไปช่องแรกที่ต้องแก้ ตัวแก้ไข rich text ส่งค่ากลับตอนเสียโฟกัส จึงต้องพาโฟกัสออกก่อนส่งเสมอ ซึ่งการกดปุ่มส่งทำให้เองอยู่แล้ว
- ไฟล์แนบเก็บแค่ชื่อกับขนาด รวมกันไม่เกิน `EMAIL_ATTACH_LIMIT` (10 MB) ไฟล์ที่เกินถูกปฏิเสธพร้อมแจ้งชื่อ การอ่านเนื้อไฟล์และอัปโหลดเป็นงานของหน้าที่ใช้บล็อก
- ร่างที่มีเนื้อหา "บันทึก" ให้เห็นเป็นข้อความสถานะหลังพิมพ์ครู่หนึ่ง (ในเครื่อง ไม่มีเซิร์ฟเวอร์) และทิ้งร่างถามผ่าน `ConfirmService`
- `app-email-inbox` ถือ `[(messages)]` เพื่อให้หน้าเพิ่มข้อความที่ส่งเข้าโฟลเดอร์ส่งแล้ว ปุ่มเขียนอีเมลและส่งต่อส่ง `composeRequested` ให้หน้าเลือกวิธีแสดงฟอร์ม ส่วนตอบกลับในกล่องใต้ข้อความส่งเองในที่ ใต้ 600px แสดงรายการหรืออีเมลทีละอย่าง
- ตัวแก้ไข `app-sf-rich-text-editor` ต้องมี `providers: [...SF_RTE_TOOLBAR_PROVIDERS, ...SF_RTE_SOURCE_PROVIDERS]` ในคอมโพเนนต์ที่ใช้ มีแค่ toolbar ตัวแก้ไขจะไม่แสดง (สูง 2px และมีข้อผิดพลาด "The renderer Content is not found")
### บล็อกแชต AI (AI chat blocks)

อยู่ใน `src/app/shared/ui/ai-chat` ดูทุกแบบที่ `/showcase/ai-chat-blocks` (แชตพื้นฐานพร้อมปุ่มบนคำตอบ แชตภาพพร้อมแนบรูปและถามใหม่ แชตพร้อมประวัติและข้อความแนะนำ และแผงผู้ช่วยลอย) ประกอบจาก `app-chat` `app-chat-message` `app-chat-actions` และ `app-chat-composer`

```html
<app-chat [(messages)]="messages" [assist]="assist" [suggestions]="prompts" />
<app-chat-history [(sessions)]="sessions" [assist]="assist" />
<app-chat-panel [(open)]="open" [assist]="assist" />
```

- `assist` เป็นฟังก์ชัน `(prompt, image) => Observable<ChatChunk>` ที่ปล่อย `{ text, final }` โดย `text` เป็นข้อความทั้งหมดจนถึงตอนนี้ ไม่ใช่ส่วนต่อท้าย ต่อบริการจริงด้วยการส่งฟังก์ชันของหน้าเอง ถ้าไม่ส่งจะใช้ตัวอย่างในเครื่อง (`createSampleAssist` ใช้ `SfAiMockService`)
- คำตอบแสดงเป็นข้อความธรรมดา (ย่อหน้ากับรายการ `-` `*` `1.`) ไม่ render HTML จึงปลอดภัยกับคำตอบจากภายนอก
- ปุ่มบนข้อความตั้งด้วย `userActions` กับ `replyActions` (`copy` `like` `dislike` `edit` `share` `download` `regenerate`) ปุ่มถามใหม่โผล่เฉพาะคำตอบสุดท้าย ส่วนแถบเครื่องมือ `tools` ใต้เธรดมี `regenerate` กับ `download` (ทั้งบทสนทนา เป็น txt พร้อม BOM)
- แก้พรอมต์แล้วคำตอบที่ตามหลังถูกตัดทิ้งและถามใหม่ ปุ่มหยุดเก็บข้อความที่ได้ไว้ ตัวช่วยบริสุทธิ์ทั้งหมด (`editUserMessage` `setFeedback` `groupSessionsByDay` ฯลฯ) อยู่ใน `ai-chat-model.ts` พร้อมสเปก
- รูปแนบเป็น object URL ในเครื่อง ไม่อัปโหลด การคัดลอกแจ้งผลทั้งสำเร็จและล้มเหลว (`chatCopyFail`) และการลบบทสนทนาในประวัติถามผ่าน `ConfirmService`
- `app-chat-history` พับแถบประวัติไว้หลังปุ่มเมื่อกว้างไม่ถึง 640px และ `app-chat-panel` ปิดด้วย Esc แล้วคืนโฟกัสปุ่มเปิด
- `app-sf-ai-assistview` กับ `app-sf-chat-ui` ยังใช้กับหน้าที่ตั้งบน Syncfusion

### บล็อกกล่องโต้ตอบ AI (AI dialog blocks)

อยู่ใน `src/app/shared/ui/ai-dialog` ดูทุกแบบที่ `/showcase/ai-dialog-blocks` (ตัวสร้างดีไซน์สองขั้น ข้อเสนอแนะเพื่อปรับปรุง และสร้างลิงก์แชร์หน้าสาธารณะ) ทั้งหมดสร้างบน `app-modal` จึงได้โฟกัสวน Esc ปิด เนื้อหาเริ่มใหม่ทุกครั้งที่เปิด และกล่องสั่นเมื่อส่งไม่ผ่าน

```html
<app-ai-design-dialog [(open)]="designOpen" (generated)="onGenerated($event)" />
<app-ai-feedback-dialog [(open)]="feedbackOpen" (sent)="onSent($event)" />
<app-ai-share-dialog [(open)]="shareOpen" [seed]="chat.id" (created)="onCreated($event)" />
```

- `app-ai-design-dialog` ส่ง `GeneratedDesign` (`name` `style` `prompt` `imageName` และ `url` ที่เป็น SVG data URL) ภาพที่เห็นวาดในเครื่องด้วย `designSvg` จากคำขอ ไม่ได้เรียกโมเดล ถ้าต่อบริการจริงให้สร้างภาพเองเมื่อรับ `generated` ปุ่มสร้างใหม่ใช้ตัวนับ `variant` เพื่อให้ได้ภาพอื่น
- `app-ai-image-upload` (`[(file)]`) รับเฉพาะ JPG PNG SVG ไม่เกิน `AI_IMAGE_LIMIT` (5 MB) ไฟล์ที่ไม่ผ่านถูกบอกชื่อและเหตุผลด้วยข้อความ ไม่ใช้สีอย่างเดียว พรีวิวเป็น object URL ในเครื่องที่คืนเมื่อเปลี่ยนไฟล์ ไม่อัปโหลด
- `app-ai-feedback-dialog` ส่ง `{ reasons, other }` ส่งได้เมื่อเลือกอย่างน้อยหนึ่งเหตุผลหรือมีข้อความ (`canSendFeedback`) ถ้าว่างกล่องสั่นและมีข้อความบอก ต่างจาก `app-modal-feedback` ที่เก็บคะแนนดาว
- `app-ai-share-dialog` ส่ง `{ scope, url }` ที่อยู่ลิงก์สร้างจาก `shareUrl(scope, seed)` เป็นที่อยู่จำลองที่คงที่ต่อคู่ scope กับ `seed` เปลี่ยนตัวเลือกแล้วลิงก์เดิมถูกล้าง ปุ่มสร้างหน้าสาธารณะกดไม่ได้จนกว่าจะมีลิงก์ และการคัดลอกแจ้งทั้งสำเร็จและล้มเหลว (`chatCopyFail`)
- ตัวช่วยบริสุทธิ์ทั้งหมด (`checkImage` `designIssues` `designSvg` `toggleReason` `shareUrl` ฯลฯ) อยู่ใน `ai-dialog-model.ts` พร้อมสเปก

### บล็อกการ์ดพรอมต์ AI (AI prompt card blocks)

อยู่ใน `src/app/shared/ui/ai-prompt-card` ดูทุกแบบที่ `/showcase/ai-prompt-card-blocks` (เลือกประเภทเนื้อหาที่ให้ AI สร้าง พรอมต์ที่บันทึกไว้ บทบาทแบบกะทัดรัด และการ์ดมีภาพปก) ประกอบจาก `app-prompt-card` (พื้นผิวการ์ด) กับ `app-prompt-card-grid` (คอลัมน์ ตัวหน่วงโหลด และข้อความว่าง)

```html
<app-prompt-card-topics [(selected)]="kind" (picked)="next($event)" />
<app-prompt-card-saved [(prompts)]="prompts" (used)="run($event)" (savedChange)="onSaved($event)" />
<app-prompt-card-compact [(selected)]="role" (picked)="setRole($event)" />
<app-prompt-card-visual [items]="items" (used)="run($event)" (copied)="onCopied($event)" />
```

- ข้อมูลของทุกแบบคือ `PromptCardItem` (`id` `title` `text` `glyph` `tone` และ `uses` `saved` สำหรับแบบที่บันทึก) ถ้าไม่ส่งจะใช้ตัวอย่างภาษาไทยจาก `ai-prompt-card-samples.ts` ทุกแบบรับ `loading` (แสดงตัวหน่วงพร้อมข้อความสถานะสำหรับโปรแกรมอ่านหน้าจอ) `disabled` และ `items` ว่างจะแสดงข้อความว่าง
- `app-prompt-card-topics` การ์ดเป็นปุ่มเดียวที่มี `aria-pressed` กดแล้วเลือก มีป้าย "เลือกแล้ว" กำกับและส่ง `picked` กดซ้ำเพื่อยกเลิก (ไม่ส่งอะไร) ใช้ลูกศรบอกว่าไปต่อขั้นถัดไป
- `app-prompt-card-saved` ถือรายการด้วย `[(prompts)]` ปุ่มบุ๊กมาร์กเป็นปุ่มสลับ (ส่ง `savedChange`) ปุ่ม "ใช้พรอมต์นี้" นับเพิ่มหนึ่งครั้งแล้วส่ง `used` ช่องค้นหากับชิป "เฉพาะที่บันทึกไว้" กรองด้วย `filterPrompts` และมีบรรทัดบอกจำนวนที่แสดงกับข้อความสถานะ `aria-live` ทุกครั้งที่บันทึกหรือใช้
- `app-prompt-card-compact` แต่ละใบเป็นปุ่มวิทยุเนทีฟที่ซ่อนด้วย `ui-visually-hidden` ภายในกลุ่ม `role="radiogroup"` จึงได้ Tab เข้ากลุ่มและลูกศรเลื่อนตัวเลือกจากเบราว์เซอร์ คำอธิบายยาวถูกตัดเหลือบรรทัดเดียวแต่ยังอยู่ใน `aria-describedby` และ tooltip
- `app-prompt-card-visual` ภาพปกใช้ `app-card-media` (แผ่นสีกับไอคอน ไม่ใช้รูปจากภายนอก) ปุ่ม "ใช้พรอมต์นี้" ส่ง `used` และปุ่มคัดลอกใช้ `copyText` ส่ง `copied` เมื่อสำเร็จ ถ้าไม่ได้จะแจ้งผ่าน `ShellNotice` (`chatCopyFail`)
- การ์ดตั้งชื่อปุ่มด้วยชื่อพรอมต์ (เช่น "ใช้พรอมต์ Midjourney") เพื่อให้ปุ่มซ้ำกันยังแยกกันได้ในโปรแกรมอ่านหน้าจอ
- ข้อความอยู่ในคีย์ `aiCard*` ของ `core/i18n` ตรรกะล้วน (`toggleChoice` `filterPrompts` `toggleSaved` `bumpUses` `savedCount` `fillText`) อยู่ใน `ai-prompt-card-model.ts` พร้อมสเปก ไอคอนใหม่ (`video` `audio` `code`) เพิ่มใน `list/list-glyph.ts`
- ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงทำเองเมื่อรับ `picked` `used` และ `copied`

### บล็อกไฮไลต์ประกาศและกิจกรรม (spotlight blocks)

อยู่ใน `src/app/shared/ui/spotlight` ดูทุกแบบที่ `/showcase/spotlight-blocks` (ขั้นตอนการใช้งาน กิจกรรมที่กำลังจะมาถึง ประกาศ และประกาศแบบกะทัดรัด) เป็นสองแผง รายการซ้ายกับการ์ดสื่อขวา ประกอบจาก `app-spotlight`

```html
<app-spotlight-steps [(active)]="step" [autoplayMs]="6000" (ctaClicked)="start($event)" />
<app-spotlight-events [items]="events" (ctaClicked)="register($event)" />
<app-spotlight-notices [items]="notices" [autoplayMs]="0" (ctaClicked)="read($event)" (picked)="log($event)" />
<app-spotlight-compact [items]="notices" (ctaClicked)="read($event)" />
```

- ข้อมูลของทุกแบบคือ `SpotlightItem` (`id` `title` `summary` `badge` `caption` `mediaTitle` `ctaLabel` และ `tone` `date` `category` `pinned` `unread` `meta`) ถ้าไม่ส่งจะใช้ตัวอย่างภาษาไทยจาก `spotlight-samples.ts` ทุกแบบรับ `loading` (ตัวหน่วงพร้อมข้อความสถานะ) และ `items` ว่างจะแสดงข้อความว่าง
- ประกอบเองได้ด้วย `app-spotlight` (`kind: 'steps' | 'events' | 'notices'` ตัวกำหนดเครื่องหมายหน้าแถว: เลขสองหลัก บล็อกวันที่ หรือไอคอนกับป้ายหมวด) ใช้ `media=false` เพื่อตัดการ์ดสื่อ
- เล่นอัตโนมัติ: แถบความคืบหน้าใต้รายการมีหนึ่งช่วงต่อหนึ่งข้อ ช่วงที่ใช้งานเต็มด้วย CSS ตาม `autoplayMs` (0 = ปิด ค่าเริ่มต้น 6000) แล้วเลื่อนข้อถัดไปและวนกลับข้อแรก หยุดเมื่อเอาเมาส์ชี้ เมื่อโฟกัสคีย์บอร์ดอยู่ในบล็อก และเมื่อบล็อกพ้นจอ ปุ่มหยุดเล่นใช้ `aria-pressed` ปิดเองเมื่อลดการเคลื่อนไหว (ค่าในแอปหรือของระบบ ตามเปลี่ยนแบบสด) หรือมีรายการเดียว
- ตัวนับ `01 / 03` เป็น `aria-live="polite"` เฉพาะตอนไม่ได้เล่นอัตโนมัติ `picked` ส่งเฉพาะที่ผู้ใช้เลือก (คลิกหรือคีย์บอร์ด) ส่วน `activeChange` ของ `[(active)]` ส่งทุกครั้งรวมถึงตอนเล่นอัตโนมัติ
- การ์ดสื่อวาดจากไล่สีตาม `tone` กับ `ui-grain` (เม็ดเกรนจากสัญญาณรบกวน SVG: ใส่ `<span class="ui-grain" aria-hidden="true">` เป็นลูกคนสุดท้ายของกล่อง `position: relative; overflow: hidden` ปรับความเข้มด้วย `--grain-opacity`) ไม่ใช้รูปจากภายนอก ลูกศรกลมส่ง `ctaClicked` ตั้งชื่อด้วย `ctaLabel` แล้วหน้าตัดสินใจเองว่าจะทำอะไร (เดโมแสดง `ShellNotice`)
- แบบประกาศเรียงปักหมุดก่อนแล้วใหม่ไปเก่าด้วย `sortNotices` เขียนวันที่เผยแพร่เป็นป้ายตามภาษา (`formatSpotlightDate`) และนับเป็นอ่านแล้วเมื่อกดลูกศร ส่วนแบบกิจกรรมใช้ `date` ทำบล็อกวันที่ (`eventDateParts`)
- ข้อความอยู่ในคีย์ `spot*` ของ `core/i18n` ตรรกะล้วนอยู่ใน `spotlight-model.ts` พร้อมสเปก ไอคอนใหม่ (`chevron` `pause` `play`) เพิ่มใน `list/list-glyph.ts`
- ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงทำเองเมื่อรับ `ctaClicked`

### บล็อกการ์ดเลือกและสรุปงบ (budget board)

อยู่ใน `src/app/shared/ui/budget-board` ดูทุกแบบที่ `/showcase/budget-board-blocks` (การ์ดเลือก แผงสรุป และบอร์ดที่ประกอบสองอย่างเข้าด้วยกัน) ใช้เมื่อผู้ใช้ต้องกดเลือกหลายตัวเลือกแล้วเห็นยอดรวมกับสัดส่วนเปลี่ยนทันที

```html
<app-budget-board [items]="items" [base]="45000" [(selected)]="selected" (toggled)="log($event)">
  <button boardTools>เลือกทั้งหมด</button>
  <app-breakdown-action boardAction label="ส่งออก" (pressed)="export()" />
  <p boardNote>ตัวเลขตัวอย่าง</p>
</app-budget-board>

<app-toggle-card-grid label="โมดูล">
  <app-toggle-card itemId="cms" label="CMS" [value]="12000" [selected]="on" (toggled)="set($event)" />
</app-toggle-card-grid>
<app-breakdown-panel [lines]="lines" [selected]="selected()" [base]="0" />
```

- ข้อมูลคือ `BudgetCardItem` (`id` `label` `description` `amount` `tone` `icon`) ถ้าไม่ส่งจะใช้ตัวอย่างภาษาไทยจาก `budget-board-samples.ts` `app-toggle-card` เป็นปุ่ม `aria-pressed` ที่ควบคุมจากหน้า (รับ `selected` ส่ง `toggled` เป็น `{ id, selected }`) มีเครื่องหมายถูกหรือบวกกับข้อความ "เลือกแล้ว" หรือ "ไม่ได้เลือก" ที่ซ่อนจากสายตา จึงไม่ใช้สีอย่างเดียว ใช้ `itemId` ไม่ใช่ `id` เพราะ `id` ชนกับแอตทริบิวต์ของ DOM
- `app-breakdown-panel` พื้น `--surface-ink` ใช้ `--on-ink` และ `--on-ink-muted` ห้ามใช้ `--nav-ink` เพราะเป็นสีเข้มในเลย์เอาต์ `floating` ยอดรวมนับขึ้นด้วย `appCountUp` แถวที่ไม่ได้เลือกแสดง "—" ผู้ใช้โปรแกรมอ่านหน้าจอได้ยินเฉพาะค่าสุดท้าย (หน่วง 450ms) ส่วนช่อง `panelAction` กับ `panelNote` ใส่ปุ่มกับหมายเหตุ
- การเลือกเก็บใน URL ได้ด้วย `parseSelection` กับ `serializeSelection` (null คือค่าเริ่มต้น ข้อความว่างคือไม่เลือกเลย) ให้เขียน URL ด้วย `Location.replaceState` ไม่ใช้ `router.navigate` เพราะ view transition ของเราเตอร์จะครอบทั้งหน้าทุกครั้งที่สลับและค้างอินพุต ตัวอย่างอยู่ที่ `features/dashboard/dashboard.ts`
- ซ่อนชุดข้อมูลของกราฟที่ไม่ได้เลือกด้วยการตัดออกจาก `series` ไม่ตั้ง `visible: false`
- ข้อความอยู่ในคีย์ `bud*` ของ `core/i18n` ตรรกะล้วน (`toggleSelected` `totalOf` `shareOf` `segmentsOf` `countText` `formatBudget`) อยู่ใน `budget-board-model.ts` พร้อมสเปก ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงทำเองเมื่อรับ `toggled`

## Motion ของคอมโพเนนต์

เพิ่มความนุ่มนวลด้วยคลาสกลางใน `src/styles/patterns.css` แทนการเขียน `transition:` เอง

| ต้องการ | ใช้ |
| --- | --- |
| เปลี่ยนสี เส้นขอบ เงา เมื่อ hover หรือโฟกัส | `ui-motion` |
| ยกการ์ดหรือพื้นผิวเล็กน้อยเมื่อ hover | `ui-motion ui-lift` |
| ย่อเล็กน้อยตอนกด (ปุ่ม ชิป แท็บ) | `ui-motion ui-press` |
| แผง เมนู ข้อความที่โผล่ขึ้นมา | `ui-pop` |
| การ์ดหรือแถวรายการที่ไล่เข้าทีละใบ | `ui-rise` กับ `[style.--i]="index"` |
| ตัวเลขตัวชี้วัดที่นับขึ้น | `appCountUp` |
| กล่องที่ส่งไม่ผ่านต้องสั่นเตือน | `ui-shake` (ตั้งแล้วถอดออกเมื่อ `animationend`) |
| ช่องในกล่องโต้ตอบที่ไล่เข้าทีละช่อง | `ui-modal-stack` (ลูกขึ้นเป็นขั้น 8 ขั้น) |
| ลูกศรที่หมุนเมื่อพับหรือกาง | `ui-chevron` (ตามตัวปุ่มที่ `aria-expanded="true"` หรือพ่อที่มี `.is-open` ปรับมุมด้วย `--chevron-turn`) |
| ส่วนที่พับเก็บความสูงเมื่อปิด | `ui-collapse` (ลูกตัวเดียวห่อเนื้อหา เปิดเมื่อตัวมันหรือพ่อตรงๆ มี `.is-open` ใส่ `[attr.inert]` ตอนปิด) |
| ไอคอนที่เด้งครั้งเดียวเมื่อสลับเป็นเปิด | `ui-bounce` |
| `<dialog>` แบบ `showModal()` (ลิ้นชัก พาเลต) ที่ต้องเลือนเข้า เลื่อน และมีฟิล์มมืด | `ui-dialog-motion` (ตั้งระยะเลื่อนด้วย `--dialog-x` `--dialog-y` และสเกลเริ่มด้วย `--dialog-s` เช่นลิ้นชัก `--dialog-x: calc(100% + var(--space-4)); --dialog-y: 0px; --dialog-s: 1` ความยาวด้วย `--dialog-dur` ความเข้มฟิล์มด้วย `--dialog-scrim`) |
| ยก/กดลึกกว่าปกติ | ตั้ง `--lift-y` หรือ `--press-scale` บนองค์ประกอบที่ใช้ `ui-lift` / `ui-press` |

- ระยะเวลามาจาก `--ui-dur`, `--ui-dur-press`, `--ui-dur-layout` และ `--ui-ease` ใน `src/styles/tokens/_scale.scss` (ชุด `--dur-*` กับ `--ease-*` เป็นสเกลดิบสำหรับนิยามโทเคน) ใน `styles:` ของคอมโพเนนต์ให้ใช้ `transition: color var(--ui-dur) var(--ui-ease)` หรือ `calc(var(--ui-dur) * 1.5)` เมื่อต้องการช้ากว่า
- โหมดลดการเคลื่อนไหว (`data-motion='reduce'` หรือ `prefers-reduced-motion` ที่ไม่ได้บังคับ `full`) ตั้งนาฬิกา `--ui-t` เป็น 0 ที่ `tokens/_scale.scss` ทุกโทเคนเวลาคูณด้วยมัน จึงไม่ต้องเขียนข้อยกเว้นเอง ค่าเวลาเฉพาะจุดเขียน `calc(260ms * var(--ui-t))`
- `ui-rise` หน่วงตามลำดับด้วย `--i * --ui-step` (ไม่เกิน 8 ขั้น) โหมดลดการเคลื่อนไหวตั้ง `--ui-step` เป็น 0ms เช่นกัน (ใช้ `ui-rise` กับ `[style.--i]` แทนดิเรกทีฟ stagger เดิม ซึ่งถูกลบแล้ว)
- `appCountUp` อ่านค่าที่จัดรูปแล้ว เช่น `1,472` `92%` `4.8` `฿1,279.00` และคงรูปเดิมระหว่างนับ ข้อความที่ไม่ใช่ตัวเลขเดียว เช่น `2026-12` จะแสดงทันที เมื่อค่าเปลี่ยนจะนับต่อจากค่าเดิม
- กราฟ ตัวเลข และการ์ดที่เล่นแอนิเมชันตอนแสดงครั้งแรก ให้ห่อด้วย `@defer (on viewport)` พร้อม `@placeholder` ที่กำหนดความสูง เพื่อให้เริ่มเล่นเมื่อเลื่อนมาถึง ไม่เล่นจบตอนยังอยู่นอกจอ
- ตัวห่อ Syncfusion ได้ motion จาก `src/styles/sf/_friendly.scss` อยู่แล้ว
- องค์ประกอบที่ห่อด้วย `app-motion-wrapper` มีแอนิเมชันเข้าฉากที่ค้าง `transform` ไว้ อย่าใส่ `ui-lift` กับตัวใน wrapper นั้น

## ฟอร์ม

- ใช้ `app-form-field` สำหรับป้าย คำใบ้ และข้อผิดพลาด
- แสดงข้อผิดพลาดหลัง blur หรือหลังกดส่ง
- เบอร์ไทยและเลขบัตรใช้ `thaiPhoneError` / `thaiNationalIdError`
- ฟอร์มสั้นทดลอง Signal Forms ได้ แต่ยังไม่ย้ายฟอร์มหลัก

## ตรวจก่อนส่ง

```powershell
npm run lint
npm test -- --watch=false
npm run build
```

ถ้างานเปลี่ยนหน้าจอ ให้เปิด `http://127.0.0.1:4300` แล้วไล่โฟลว์จริง รวมสถานะว่าง ผิดพลาด และบทบาทที่ถูกจำกัด
