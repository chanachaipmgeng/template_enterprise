---
name: add-sf-wrapper
description: Add or update a thin Syncfusion wrapper under src/app/shared/sf, including catalog registration, Thai locale strings, and preview gates. Use when wrapping a new Syncfusion control or changing an existing app-sf component.
---

# เพิ่มตัวห่อ Syncfusion

อ่าน `src/app/shared/sf/README.md` ก่อนลงมือ

## ขั้นตอน

1. สร้าง `src/app/shared/sf/sf-<name>/sf-<name>.ts` selector `app-sf-<name>`
2. ใช้ standalone, OnPush, `input()` / `output()` และ `options` สำหรับส่งค่าต่อ
3. ห้ามใส่ชนิดข้อมูลธุรกิจ ข้อมูลจำลองอยู่ในเดโมแคตตาล็อก
4. ส่งออกจาก `src/app/shared/sf/index.ts`
5. ลงทะเบียนในไฟล์กลุ่มที่ตรงกันใน `src/app/features/catalog/registry/` (เช่น `inputs.ts`) และเพิ่มตัวโหลดเดโมใน `registry/loaders.ts` ตัวช่วยตัวเลือกใช้จาก `shared/sf/sf-options.ts`
6. ใส่ข้อความไทยใน `src/app/core/syncfusion-th.ts`
7. ถ้าเป็น Preview ให้กันด้วย `SF_PREVIEW_ENABLED` และเรนเดอร์ที่ `/catalog` เท่านั้น
8. สไตล์ในตัวห่อใช้โทเคน `var(--space-*)` / `var(--text-*)` / `var(--radius-*)` ห้ามเพิ่มสี hex ใหม่
9. รัน `npm run catalog-coverage`, lint, `npm run check:styles`, test, build

## ข้อจำกัดรุ่น

แพ็กเกจปักที่ 32.2.x Form Builder และ Form Renderer ไม่มีรุ่นนี้ ห้ามติดตั้งเมเจอร์ใหม่เพียงเพื่อห่อ
