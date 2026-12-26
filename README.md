# Enterprise Shell

เทมเพลตเริ่มต้น Angular 22 สำหรับแอปองค์กร ใช้ภาษาออกแบบ Obsidian Royal, โทเคนพื้นผิว, โมชัน และชุดคอมโพเนนต์กลาง พร้อม Syncfusion แบบบาง

รีโปสาธารณะ: [chanachaipmgeng/template_enterprise](https://github.com/chanachaipmgeng/template_enterprise)

## เริ่มใช้งาน

1. คัดลอก `.env.example` เป็น `.env` แล้วใส่คีย์ Syncfusion ของคุณใน `SYNCFUSION_LICENSE`
2. ติดตั้งและรัน

```powershell
npm install
npm start
```

แอปเปิดที่ `http://127.0.0.1:4300` หน้าแรกหลังเข้าสู่ระบบคือ `/home`

เข้าสู่ระบบด้วยบัญชีเดโม เลือกบทบาทผู้ดูแล หัวหน้าทีม หรือสมาชิก เพื่อดูเมนูและสิทธิ์ ยังไม่ต่อระบบยืนยันตัวตนจริง

สมาชิกจะไม่เห็นเมนูตั้งค่า และเปิด `/settings` แล้วจะไปหน้าไม่มีสิทธิ์

หน้าตั้งค่าปรับธีม ความหนาแน่น ภาษา โมชัน การแจ้งเตือน และข้อมูลติดต่อเดโมได้ ค่าเหล่านี้เก็บในเบราว์เซอร์

กด `Ctrl+K` เพื่อค้นหาหน้าและคอมโพเนนต์

รายละเอียดเพิ่มอยู่ใน [docs/](docs/architecture.md) และกติกาสำหรับเอเจนต์อยู่ใน [AGENTS.md](AGENTS.md)

## คำสั่ง

```powershell
npm start
npm run build
npm test -- --watch=false
npm run lint
npm run check:styles
npm run format
npm run analyze
npm run check:layers
npm run catalog-coverage
```

`prestart` และ `prebuild` จะเขียนไฟล์ไลเซนส์จาก `.env` แล้วประกอบธีม Syncfusion ชุด tailwind3 ไปที่ `public/assets/themes/` (แยกจาก Tailwind 4 ที่ใช้เขียนสไตล์หน้า ดู `src/styles/tailwind.css`)

เมื่อปิด `environment.useMockApi` ให้รัน `ng serve` คู่กับ `proxy.conf.json` ซึ่งชี้ `/api` ไปที่ `http://127.0.0.1:8080`

## โครงสร้าง

- `src/environments` — ค่าคอนฟิกต่อสภาพแวดล้อม และสวิตช์ข้อมูลจำลอง
- `src/app/core` — ธีม, เซสชัน, สิทธิ์, เมนู, การแจ้งเตือน, ยืนยันการทำลาย, ตัวตรวจไทย, ตัวดัก HTTP, ค่ากำหนดหน้าจอ
- `src/app/layout` — แถบข้าง 244/64 (หรือแบบ 2 ชั้น `nested`), AppBar, แผงค้นหา, toast และ confirm host
- `src/app/shared/ui` — คอมโพเนนต์กลาง รวมสถานะโหลด ว่าง ผิดพลาด หน้าสถานะ (`status-screen`) ส่วนหัวหน้า 13 แบบ (`page-header`) ช่องค้นหา 5 แบบ (`search`) การแบ่งหน้า (`pagination`) คะแนนและรีวิว 6 แบบ (`rating`) บล็อกกราฟ 7 แบบ (`chart`) บล็อกปฏิทิน 4 แบบ (`calendar`) บล็อกตาราง 6 แบบ (`grid-blocks`) บล็อกสถิติ 12 แบบ (`stat`) บล็อกแจ้งเตือน 10 แบบ (`notification`) บล็อกตัวกรอง 8 แบบ (`filter`) บล็อกรายการ 11 แบบ (`list`) บล็อกไทล์ 5 แบบ (`tile`) การ์ดเนื้อหา 15 แบบ (`content-card`) กล่องโต้ตอบ 11 แบบ (`modal`) คำถามที่พบบ่อย 6 แบบ (`faq`) อีเมล 4 แบบ (`email`) แชต AI 4 แบบ (`ai-chat`) กล่องโต้ตอบ AI 3 แบบ (`ai-dialog`) การ์ดพรอมต์ AI 4 แบบ (`ai-prompt-card`) ไฮไลต์ประกาศและกิจกรรม 4 แบบ (`spotlight`) การ์ดเลือกและสรุปงบ 3 แบบ (`budget-board`) ขนาดไฟล์ และเวลาสัมพันธ์ (จำนวนแบบของแต่ละบล็อกนับที่บรรทัดนี้ที่เดียว ที่อื่นดูที่หน้า showcase ของบล็อกนั้น)
- `src/styles` — โทเคนกลาง (`tokens/`), CSS ของเชลล์ (`shell/`), Tailwind 4 (`tailwind.css`) และคลาสกลาง `ui-*` (`patterns.css`)
- `src/app/shared/motion` — motion-wrapper, count-up, spotlight
- `src/app/shared/sf` — ห่อ Syncfusion กติกาอยู่ใน `src/app/shared/sf/README.md`
- `src/app/features` — หน้า lazy: auth (login, signed-out, locked), home, portal, dashboard, records, showcase, catalog, settings, coming-soon, errors
- เมนูพื้นที่ทำงานคือหน้าแอปตั้งต้น ส่วนชุดคอมโพเนนต์กับจอตัวอย่างอยู่ในคลังนักพัฒนา จอตัวอย่างมีสูตรหน้า ชุดทดลองตัวห่อ บล็อกหน้า และบล็อก AI หน้าประกอบจากบล็อกใน `shared/ui` ไม่มีชั้น widgets แยก
- `.cursor/rules` และ `.cursor/skills` — กติกาและขั้นตอนสำหรับเอเจนต์

หน้าแรกและรายการใช้ชั้น API ในโฟลเดอร์ฟีเจอร์ เมื่อ `useMockApi` เป็น `true` จะใช้ข้อมูลในเครื่อง เมื่อเป็น `false` จะเรียก `apiUrl`

`environment.showCatalog` ค่าเริ่มต้นเป็น `true` จึงเปิด `/catalog` ให้ผู้พัฒนา ตั้งเป็น `false` แล้วชุดคอมโพเนนต์จะหายจากเมนู พาเลตคำสั่ง และเส้นทาง จอตัวอย่างยังเปิดได้

## กติกาภาพ

- โหมดมืดเป็นค่าเริ่ม คลาสธีมคือ `e-dark-mode` / `e-light-mode`
- ห้ามใส่ `:hover` แบบ `transform` บน `.e-btn`, `.e-card`, `.e-dialog`
- สีหลักคงโทนน้ำเงิน `#2746b3` ถึง `#3154cc` คู่กับ violet สำหรับจุดเน้น
- ข้อความหน้าจอหลักเป็นภาษาไทย ค่าเริ่มต้นของ `th` / `en` อยู่ใน `src/app/core/i18n/` (`th.ts` กับ `en.ts`)
- คอมโพเนนต์ใช้ `OnPush`, `signal`, และ `@if` / `@for`

## เพิ่มฟีเจอร์ใหม่

1. สร้างโฟลเดอร์ `src/app/features/<name>/` พร้อมหน้าและ `routes.ts`
2. โหลดด้วย `loadChildren` จาก `app.routes.ts` ใต้เชลล์ที่ต้องเข้าสู่ระบบ
3. ถ้าหน้าจำกัดบทบาท ให้ใส่ `canActivate: [roleGuard(['admin', 'lead'])]` และเพิ่มรายการใน `src/app/core/navigation.ts`
4. ดึงข้อมูลผ่านไฟล์ `api.ts` ของฟีเจอร์ เพื่อสลับข้อมูลจำลองกับ HTTP ได้จาก `useMockApi`
5. ใช้ `PageWorkspace`, `PageHead`, และ `PageStatus` เป็นโครงหน้า แล้วผูกสถานะโหลด ว่าง และผิดพลาด ถ้าต้องมีแท็บ ตัวกรอง หรือเส้นทางเหนือเนื้อหา ให้เลือกแบบจาก `shared/ui/page-header` (ดู `/showcase/headers`)
6. จัดสไตล์ด้วยคลาส `ui-*` และโทเคน `var(--space-*)` / `var(--text-*)` ห้ามเพิ่มสี hex ใหม่ใน `styles:`
7. รัน `npm run lint`, `npm run check:styles`, `npm run check:layers`, `npm test -- --watch=false`, และ `npm run build` ก่อนส่งงาน

ขั้นตอนละเอียดอยู่ใน [docs/adding-features.md](docs/adding-features.md)
