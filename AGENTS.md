# คู่มือเอเจนต์สำหรับ Enterprise Shell

อ่านไฟล์นี้ก่อนแก้โค้ด แล้วทำตามกฎใน `.cursor/rules/` และสกิลใน `.cursor/skills/` เมื่อตรงกับงาน

## โปรเจกต์นี้คืออะไร

เทมเพลต Angular 22 แบบ standalone + signals + OnPush สำหรับแอปองค์กร ใช้ Syncfusion ผ่านตัวห่อ `app-sf-*` ธีม Obsidian Royal และข้อความไทยเป็นค่าเริ่มต้น

เซสชันเดโมเก็บใน `sessionStorage` คีย์ `es-session` ข้อมูลเริ่มต้นมาจาก mock API เมื่อ `environment.useMockApi` เป็น `true`

## โครงสร้างที่ต้องรักษา

| พื้นที่ | หน้าที่ |
| --- | --- |
| `src/app/core` | session, guards, interceptor, i18n, notice, confirm, validators |
| `src/app/layout` | เชลล์ เมนู (รวมแถบข้าง 2 ชั้น `nested` และ `nav-groups.ts`) toast และ confirm host |
| `src/app/features` | หน้า lazy ของผลิตภัณฑ์ |
| `src/app/shared/sf` | ตัวห่อ Syncfusion |
| `src/app/shared/ui` | ชิ้นส่วนหน้า เช่น form-field, page-status, confirm dialog |

## กติกาหลัก

- หน้าฟีเจอร์ใช้ `app-sf-*` แทนการผูก Syncfusion ตรง ยกเว้นจอ showcase ที่ประเมินของใหม่
- รายการฝั่งเซิร์ฟเวอร์ใช้ `ListQuery` / `ListPage` และ `app-sf-grid` โหมด `serverPaging`
- ซ่อนปุ่มตามบทบาทด้วย `*appHasRole` คู่กับ `roleGuard`
- คำขอดูข้อมูลที่หน้าโชว์ `PageStatus` เองให้ตั้ง `skipGlobalErrorToast()`
- ยืนยันการทำลายข้อมูลผ่าน `ConfirmService`
- ตรวจเบอร์ไทยและเลขบัตรด้วย `thai-validators` แล้วส่งข้อความเข้า `app-form-field` หลังผู้ใช้โต้ตอบ
- ดาวน์โหลดไฟล์ผ่าน `file-download` และใส่ UTF-8 BOM เมื่อเป็น CSV
- สไตล์ใช้ Tailwind 4 (ไม่มี preflight) กับโทเคนใน `src/styles/tokens` ใช้คลาส `ui-*` จาก `src/styles/patterns.css` ก่อนเขียน CSS ในคอมโพเนนต์ และใช้ `var(--text-*)`, `var(--space-*)`, `var(--radius-*)` ห้ามเพิ่มสี hex ใหม่ใน `styles:` (ตรวจด้วย `npm run check:styles`)
- หน้าที่ต้องมีแท็บ ตัวกรอง เส้นทาง หรือปุ่มลัดเหนือเนื้อหา ใช้ส่วนหัวใน `src/app/shared/ui/page-header` (13 แบบ ดูที่ `/showcase/headers`) แทนการเขียนแถบเอง
- ช่องค้นหาที่เปิดรายการผลลัพธ์ใต้ช่อง ใช้ `src/app/shared/ui/search` (5 แบบ ดูที่ `/showcase/search`) แทนการเขียนป๊อปอัปเอง
- ตัวควบคุมการแบ่งหน้าที่ต้องการเลขหน้า จำนวนต่อหน้า และสรุป ใช้ `src/app/shared/ui/pagination` (`app-pagination` ดูที่ `/showcase/pagination`) ส่วนตาราง Syncfusion ยังใช้ตัวแบ่งหน้าของ `app-sf-grid`
- ดาวคะแนน สรุปคะแนน การ์ดรีวิว และแบบสอบถามความพึงพอใจ ใช้ `src/app/shared/ui/rating` (6 แบบ ดูที่ `/showcase/reviews`) แทนการเขียนเอง และไม่ใช้ `app-sf-rating`
- motion ของคอมโพเนนต์ใช้คลาส `ui-motion` `ui-lift` `ui-press` `ui-pop` และโทเคน `--ui-dur` `--ui-ease` `--ui-dur-press` แทนการเขียนค่า `transition:` เอง โหมดลดการเคลื่อนไหวตั้ง `--ui-dur` เป็น 0ms ให้เองจึงไม่ต้องเพิ่มรายการยกเว้น
- อย่าย้าย auth ของ MyHR, ngx-translate, ธีม M3, หรือ `BaseCrudListComponent` เข้ามาทั้งก้อน
- ยังไม่เปิด PWA จนกว่าจะมีโฮสต์จริง
- Signal Forms ใช้ได้กับฟอร์มสั้นบน Angular 22 แต่ฟอร์มหลักยังเป็น signals + `app-form-field`

## คำสั่งตรวจงาน

```powershell
npm run lint
npm run check:styles
npm test -- --watch=false
npm run build
```

แอปพัฒนาเปิดที่ `http://127.0.0.1:4300` หลัง `npm start`

## เอกสาร

- [README.md](README.md) — เริ่มใช้งาน
- [docs/architecture.md](docs/architecture.md) — สถาปัตยกรรม
- [docs/adding-features.md](docs/adding-features.md) — เพิ่มหน้า รายการ และตัวห่อ
- [src/app/shared/sf/README.md](src/app/shared/sf/README.md) — สัญญาตัวห่อ Syncfusion
