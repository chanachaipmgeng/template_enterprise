# Enterprise Shell

เทมเพลตเริ่มต้น Angular 22 สำหรับแอปองค์กร ใช้ภาษาออกแบบ Obsidian Royal, โทเคนพื้นผิว, โมชัน และชุดคอมโพเนนต์กลาง พร้อม Syncfusion แบบบาง

## เริ่มใช้งาน

1. คัดลอก `.env.example` เป็น `.env` แล้วใส่คีย์ Syncfusion ของคุณใน `SYNCFUSION_LICENSE`
2. ติดตั้งและรัน

```powershell
npm install
npm start
```

แอปเปิดที่ `http://127.0.0.1:4300` หน้าแรกหลังเข้าสู่ระบบคือ `/home`

เข้าสู่ระบบด้วยปุ่ม **เข้าใช้แบบเดโม** ไม่มีการต่อระบบยืนยันตัวตนจริง

## คำสั่ง

```powershell
npm run build
```

`prestart` และ `prebuild` จะเขียนไฟล์ไลเซนส์จาก `.env` แล้วประกอบธีม Tailwind 3 ไปที่ `public/assets/themes/`

## โครงสร้าง

- `src/app/core` — ธีม, เซสชัน, เมนู, การแจ้งเตือน, ตัวดัก HTTP
- `src/app/layout` — แถบข้าง 244/64, AppBar, แท็บตามหน้า
- `src/app/shared/ui` — คอมโพเนนต์กลาง
- `src/app/shared/motion` — spotlight, reveal, stagger, count-up
- `src/app/shared/sf` — ห่อ Syncfusion กติกาอยู่ใน `src/app/shared/sf/README.md`
- `src/app/features` — หน้า lazy: login, home, records, showcase, catalog, settings

## กติกาภาพ

- โหมดมืดเป็นค่าเริ่ม คลาสธีมคือ `e-dark-mode` / `e-light-mode`
- ห้ามใส่ `:hover` แบบ `transform` บน `.e-btn`, `.e-card`, `.e-dialog`
- สีหลักคงโทนน้ำเงิน `#2746b3` ถึง `#3154cc` คู่กับ violet สำหรับจุดเน้น
- ข้อความหน้าจอหลักเป็นภาษาไทย
- คอมโพเนนต์ใช้ `OnPush`, `signal`, และ `@if` / `@for`

เพิ่มฟีเจอร์ใหม่เป็นโฟลเดอร์ใน `features/` แล้วโหลดด้วย `loadChildren` จาก `app.routes.ts`
