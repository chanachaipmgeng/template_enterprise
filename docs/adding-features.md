# เพิ่มฟีเจอร์ในเทมเพลต

ใช้เอกสารนี้เมื่อเพิ่มหน้า รายการ หรือตัวห่อ Syncfusion โดยไม่ทำให้โครงเชลล์เพี้ยน

## หน้าใหม่

1. สร้าง `src/app/features/<name>/` มีอย่างน้อยหน้า, `routes.ts`, และ `api.ts` ถ้ามีข้อมูล
2. ลงทะเบียนใน `src/app/app.routes.ts` ด้วย `loadChildren` ใต้เชลล์
3. เพิ่มเมนูใน `src/app/core/navigation.ts` ถ้าผู้ใช้ต้องเปิดจากแถบข้าง
4. ถ้าจำกัดบทบาท ใส่ `roleGuard` ใน `routes.ts` และ `roles` ในเมนู
5. ใช้ `PageWorkspace` + `PageHead` + `PageStatus`
6. ข้อความที่ต้องสลับภาษาให้ใส่คีย์ใน `src/app/core/i18n.ts` ทั้ง `th` และ `en`

ตัวอย่างเส้นทางจำกัดสิทธิ์อยู่ที่ `src/app/features/settings/routes.ts`

## หน้ารายการฝั่งเซิร์ฟเวอร์

ทำตามหน้า `records`:

- store ถือ `ListQuery` และเรียก `api.list(query)`
- กริดเปิด `serverPaging: true` และส่ง `totalCount` กับ `page`
- รับ `stateChange` แล้วเรียก `applyGridState`
- ส่งออก CSV ผ่าน `exportCsv` ซึ่งใส่ UTF-8 BOM
- ลบรายการผ่าน `ConfirmService.ask()` ก่อนลบจริง
- ซ่อนปุ่มสร้าง/ลบด้วย `*appHasRole`

แคตตาล็อกยังใช้กริดโหมดลูกข่ายได้ ไม่ต้องเปิด `serverPaging` ทุกตาราง

## ตัวห่อ Syncfusion ใหม่

ทำตาม `src/app/shared/sf/README.md`

- ไฟล์ `src/app/shared/sf/sf-<name>/sf-<name>.ts`
- selector `app-sf-<name>`
- standalone + OnPush + `input()` / `output()`
- มี `options` สำหรับส่งค่าต่อโดยไม่แยกสาขาตัวห่อ
- ลงทะเบียนในแคตตาล็อกที่ `sf-catalog.registry.ts`
- ใส่ข้อความไทยของแพ็กเกจใน `src/app/core/syncfusion-th.ts`

หน้าธุรกิจเรียกตัวห่อ แคตตาล็อกและ showcase เท่านั้นที่ประเมินของใหม่โดยตรงได้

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
