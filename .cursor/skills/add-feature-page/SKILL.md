---
name: add-feature-page
description: Add a lazy feature page to the enterprise-shell Angular template, including routes, navigation, role guards, PageWorkspace layout, and feature API. Use when creating a new screen, route, or workspace page in this repo.
---

# เพิ่มหน้าฟีเจอร์

## ขั้นตอน

1. สร้าง `src/app/features/<name>/` มีหน้า standalone + OnPush, `routes.ts`, และ `api.ts` ถ้ามีข้อมูล
2. ลงทะเบียนใน `src/app/app.routes.ts` ด้วย `loadChildren` ใต้เชลล์ที่ผ่าน `authGuard`
3. เพิ่มเมนูใน `src/app/core/navigation.ts` เมื่อผู้ใช้ต้องเปิดจากแถบข้าง
4. ถ้าจำกัดบทบาท ใส่ `canActivate: [roleGuard([...])]` และ `roles` ในเมนู คู่กับ `*appHasRole` ที่ปุ่มในหน้า
5. ใช้ `PageWorkspace`, `PageHead`, `PageStatus` ผูกโหลด ว่าง และผิดพลาด
6. ข้อความที่สลับภาษาใส่คีย์ใน `src/app/core/i18n.ts` ทั้งไทยและอังกฤษ
7. ตรวจด้วย `npm run lint`, `npm test -- --watch=false`, `npm run build` แล้วเปิดหน้าในเบราว์เซอร์

## ตัวอย่างเส้นทาง

ดู `src/app/features/settings/routes.ts` สำหรับหน้าจำกัดบทบาท และ `src/app/features/home/routes.ts` สำหรับหน้าทั่วไป

## สิ่งที่ห้ามทำ

- อย่าผูก Syncfusion ตรงในหน้าธุรกิจ
- อย่าย้าย auth หรือ i18n จากเทมเพลตอื่นทั้งก้อน
