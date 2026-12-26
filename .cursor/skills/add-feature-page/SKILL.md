---
name: add-feature-page
description: Add a lazy feature page to the enterprise-shell Angular template, including routes, navigation, role guards, PageWorkspace layout, and feature API. Use when creating a new screen, route, or workspace page in this repo.
---

# เพิ่มหน้าฟีเจอร์

## ขั้นตอน

1. สร้าง `src/app/features/<name>/` มีหน้า standalone + OnPush, `routes.ts`, และ `api.ts` ถ้ามีข้อมูล
2. ลงทะเบียนใน `src/app/app.routes.ts` ด้วย `loadChildren` ใต้เชลล์ที่ผ่าน `authGuard`
3. เพิ่มเมนูในส่วนพื้นที่ทำงานของ `src/app/core/navigation.ts` เมื่อผู้ใช้ต้องเปิดจากแถบข้าง ชุดคอมโพเนนต์กับจอตัวอย่างอยู่ในส่วนคลังนักพัฒนา
4. ถ้าจำกัดบทบาท ใส่ `canActivate: [roleGuard([...])]` และ `roles` ในเมนู คู่กับ `*appHasRole` ที่ปุ่มในหน้า
5. ใช้ `PageWorkspace`, `PageHead`, `PageStatus` ผูกโหลด ว่าง และผิดพลาด
6. ถ้าต้องมีแท็บ ตัวกรอง เส้นทาง หรือปุ่มลัดเหนือเนื้อหา เลือกส่วนหัวจาก `src/app/shared/ui/page-header` (ดูที่ `/showcase/headers` และหัวข้อ "ส่วนหัวหน้า" ใน `docs/adding-features.md`) แทนการเขียนแถบเอง
7. ถ้าต้องมีรายการ ไทล์ การ์ด กล่องโต้ตอบ (ฟอร์มสร้าง/แก้ รายละเอียด ตั้งค่า) หน้าคำถามที่พบบ่อย หน้าอีเมล แชต AI การ์ดพรอมต์ AI ไฮไลต์ประกาศและกิจกรรม หรือการ์ดเลือกพร้อมสรุปงบ เลือกจาก `shared/ui/list` `tile` `content-card` `modal` `faq` `email` `ai-chat` `ai-dialog` `ai-prompt-card` `spotlight` `budget-board` (ดูที่ `/showcase/list-blocks` `/showcase/tile-blocks` `/showcase/card-blocks` `/showcase/modal-blocks` `/showcase/faq-blocks` `/showcase/email-blocks` `/showcase/ai-chat-blocks` `/showcase/ai-dialog-blocks` `/showcase/ai-prompt-card-blocks` `/showcase/spotlight-blocks` `/showcase/budget-board-blocks`) แทนการเขียนเอง กล่องโต้ตอบใช้ `app-modal` ไม่ผูก `app-sf-dialog` ตรง
8. สไตล์ใช้คลาส `ui-*` จาก `src/styles/patterns.css` และโทเคน `var(--space-*)`, `var(--text-*)`, `var(--radius-*)` ห้ามเพิ่มสี hex ใหม่ใน `styles:`
9. ข้อความที่สลับภาษาใส่คีย์ใน `src/app/core/i18n.ts` ทั้งไทยและอังกฤษ
10. ตรวจด้วย `npm run lint`, `npm run check:styles`, `npm test -- --watch=false`, `npm run build` แล้วเปิดหน้าในเบราว์เซอร์

## ตัวอย่างเส้นทาง

ดู `src/app/features/settings/routes.ts` สำหรับหน้าจำกัดบทบาท และ `src/app/features/home/routes.ts` สำหรับหน้าทั่วไป

## สิ่งที่ห้ามทำ

- อย่าผูก Syncfusion ตรงในหน้าธุรกิจ
- อย่าย้าย auth หรือ i18n จากเทมเพลตอื่นทั้งก้อน
