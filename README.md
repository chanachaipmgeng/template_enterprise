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

เข้าสู่ระบบด้วยบัญชีเดโม เลือกบทบาทผู้ดูแล หัวหน้าทีม หรือสมาชิก เพื่อดูเมนูและสิทธิ์ ไม่มีการต่อระบบยืนยันตัวตนจริง

สมาชิกจะไม่เห็นเมนูตั้งค่า และเปิด `/settings` แล้วจะไปหน้าไม่มีสิทธิ์

หน้าตั้งค่าปรับธีม ความหนาแน่น ภาษา โมชัน และการแจ้งเตือนได้ ค่าเหล่านี้เก็บในเบราว์เซอร์

กด `Ctrl+K` เพื่อค้นหาหน้าและคอมโพเนนต์

## คำสั่ง

```powershell
npm run build
npm test -- --watch=false
npm run lint
```

`prestart` และ `prebuild` จะเขียนไฟล์ไลเซนส์จาก `.env` แล้วประกอบธีม Tailwind 3 ไปที่ `public/assets/themes/`

## โครงสร้าง

- `src/environments` — ค่าคอนฟิกต่อสภาพแวดล้อม และสวิตช์ข้อมูลจำลอง
- `src/app/core` — ธีม, เซสชัน, สิทธิ์, เมนู, การแจ้งเตือน, ตัวดัก HTTP, ค่ากำหนดหน้าจอ
- `src/app/layout` — แถบข้าง 244/64, AppBar, แผงค้นหา
- `src/app/shared/ui` — คอมโพเนนต์กลาง รวมสถานะโหลด ว่าง และผิดพลาด
- `src/app/shared/motion` — spotlight, reveal, stagger, count-up
- `src/app/shared/sf` — ห่อ Syncfusion กติกาอยู่ใน `src/app/shared/sf/README.md`
- `src/app/features` — หน้า lazy: login, home, records, showcase, catalog, settings

หน้าแรกและรายการใช้ชั้น API ในโฟลเดอร์ฟีเจอร์ เมื่อ `useMockApi` เป็น `true` จะใช้ข้อมูลในเครื่อง เมื่อเป็น `false` จะเรียก `apiUrl`

## กติกาภาพ

- โหมดมืดเป็นค่าเริ่ม คลาสธีมคือ `e-dark-mode` / `e-light-mode`
- ห้ามใส่ `:hover` แบบ `transform` บน `.e-btn`, `.e-card`, `.e-dialog`
- สีหลักคงโทนน้ำเงิน `#2746b3` ถึง `#3154cc` คู่กับ violet สำหรับจุดเน้น
- ข้อความหน้าจอหลักเป็นภาษาไทย
- คอมโพเนนต์ใช้ `OnPush`, `signal`, และ `@if` / `@for`

## เพิ่มฟีเจอร์ใหม่

1. สร้างโฟลเดอร์ `src/app/features/<name>/` พร้อมหน้าและ `routes.ts`
2. โหลดด้วย `loadChildren` จาก `app.routes.ts` ใต้เชลล์ที่ต้องเข้าสู่ระบบ
3. ถ้าหน้าจำกัดบทบาท ให้ใส่ `canActivate: [roleGuard(['admin', 'lead'])]` และเพิ่มรายการใน `src/app/core/navigation.ts`
4. ดึงข้อมูลผ่านไฟล์ `api.ts` ของฟีเจอร์ เพื่อสลับข้อมูลจำลองกับ HTTP ได้จาก `useMockApi`
5. ใช้ `PageWorkspace`, `PageHead`, และ `PageStatus` เป็นโครงหน้า แล้วผูกสถานะโหลด ว่าง และผิดพลาด
6. รัน `npm run lint`, `npm test -- --watch=false`, และ `npm run build` ก่อนส่งงาน
