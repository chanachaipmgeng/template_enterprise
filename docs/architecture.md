# สถาปัตยกรรม

Enterprise Shell เป็นเทมเพลตฝั่งหน้าเว็บ ไม่มีแบ็กเอนด์ในรีโปนี้ แอปคุยกับชั้น API ของแต่ละฟีเจอร์ ซึ่งสลับระหว่างข้อมูลจำลองกับ HTTP ตาม `environment.useMockApi`

## ชั้นของแอป

```
login (guest)
signed-out (guest)
locked (เซสชันที่ถูกล็อก)
app-shell (auth)
  ├─ home
  ├─ records
  ├─ catalog
  ├─ showcase
  ├─ coming-soon
  ├─ settings (admin, lead)
  └─ ** (404)
```

`authGuard` ส่งผู้ใช้ที่ยังไม่เข้าสู่ระบบไป `/login` พร้อม `returnUrl` ที่ผ่าน `safeReturnUrl` `guestGuard` กันผู้ที่เข้าสู่ระบบแล้วไม่ให้กลับหน้าเข้าสู่ระบบ

- `/signed-out` อยู่นอกเชลล์ นับถอยหลัง 5 วินาทีแล้วไป `/login` ปุ่มออกจากระบบในเชลล์พามาหน้านี้ ส่วน 401 จาก interceptor ยังไป `/login` ตรง ๆ
- `/locked` อยู่นอกเชลล์ ใช้ `lockedGuard` ผู้ใช้กดล็อกเซสชัน (ปุ่มที่เมนู หรือ Ctrl+Shift+L) แล้วกรอกอีเมลของบัญชีเดิมเพื่อปลดล็อก สถานะล็อกเก็บใน `sessionStorage` คีย์ `es-locked` และ `authGuard` ส่งเซสชันที่ล็อกมาหน้านี้
- 404 และ `/coming-soon` อยู่ในเชลล์ รายการเมนูที่ตั้ง `comingSoon: true` ใน `navigation.ts` จะพาไป `/coming-soon?feature=ชื่อเมนู`
- ทั้งสี่หน้าใช้ `app-status-screen` ที่มี 3 เลย์เอาต์ (`simple`, `visual`, `highlights`) ดูตัวอย่างได้ด้วย `?layout=`

## เซสชันและสิทธิ์

- บทบาท: `admin`, `lead`, `member`
- เซสชันเดโมอยู่ใน `sessionStorage` คีย์ `es-session`
- เมนูกรองด้วย `navForRole`
- ปุ่มในหน้าซ่อนด้วย `*appHasRole`
- หน้าจำกัดสิทธิ์ใช้ `roleGuard`

นี่ยังเป็นบัญชีเดโมสำหรับเทมเพลต ยังไม่ใช่ระบบยืนยันตัวตนจริง

## ข้อมูลและการเรียก API

แต่ละฟีเจอร์มี `api.ts` ของตัวเอง ตัวอย่างรายการฝั่งเซิร์ฟเวอร์อยู่ที่ `src/app/features/records/api.ts`

สัญญาหน้ารายการ:

- ส่ง `ListQuery` ได้แก่ `search`, `status`, `page`, `pageSize`, `sort`, `sortDir`
- รับ `ListPage<T>` ได้แก่ `items`, `total`, `statusCounts`

เมื่อหน้าแสดง `PageStatus` เอง ให้ใส่ `skipGlobalErrorToast()` เพื่อไม่ให้ toast ซ้ำกับข้อความในหน้า

ตัวดัก HTTP แนบ `Authorization` เมื่อมีโทเคนเดโม ลอง GET ใหม่เมื่อสถานะเป็น 0, 408, 429, 502, 503 หรือ 504 แล้วเด้งไปเข้าสู่ระบบเมื่อได้ 401

เมื่อปิด mock API ตอนพัฒนา ให้ใช้ `proxy.conf.json` ซึ่งส่ง `/api` ไป `http://127.0.0.1:8080`

## ส่วนติดต่อผู้ใช้

- โครงหน้า: `PageWorkspace`, `PageHead`, `PageStatus`
- ส่วนหัวที่มีแท็บ ตัวกรอง เส้นทาง และปุ่มลัด: 13 แบบใน `src/app/shared/ui/page-header` (ดูตัวอย่างที่ `/showcase/headers`)
- ฟอร์มหลัก: signals คู่กับ `app-form-field`
- ตาราง: `app-sf-grid` โหมดลูกข่ายเป็นค่าเริ่ม รายการจริงเปิด `serverPaging`
- ยืนยันการทำลาย: `ConfirmService.ask()` ผ่าน host ในเชลล์
- ข้อความสองภาษา: `t()` และ `localeSignal()` ใน `src/app/core/i18n.ts`

## สไตล์

ลำดับสไตล์ใน `angular.json`: ฟอนต์, `tokens/index.scss`, `tailwind.css`, `styles.scss`, `sf/index.scss`

- `src/styles/tokens/` โทเคนกลาง (สี ขนาดตัวอักษร ระยะ มุมโค้ง จังหวะเคลื่อนไหว) เพิ่มโทเคนที่นี่ก่อนใช้ค่าใหม่
- `src/styles/tailwind.css` ใช้ Tailwind 4 แบบไม่มี preflight เพื่อไม่ชน Syncfusion
  - ขนาดตัวอักษร มุมโค้ง และระยะใช้ชื่อเดียวกับโทเคน utility จึงได้ค่าชุดเดียวกัน (`text-sm`, `rounded-lg`, `leading-tight`)
  - สีของธีมใช้ได้เป็น `text-ink`, `bg-primary`, `border-line` และ `dark:` ตามคลาส `.e-dark-mode`
  - breakpoint ตรงกับ `--bp-*` (`sm` 640, `md` 900, `lg` 1100, `xl` 1280)
- `src/styles/patterns.css` คลาสกลาง `ui-glass-card`, `ui-chip`, `ui-pill`, `ui-brand-mark`, `ui-eyebrow`, `ui-heading-1/2`, `ui-lead`, `ui-gradient-text`, `ui-stack`, `ui-cluster`, `ui-grid-2/3`, `ui-form-grid`, `ui-header-*` (บาร์ แถว กลุ่ม ชื่อ และช่องของส่วนหัวหน้า) อยู่ใน layer `utilities` จึงใช้ร่วมกับตัวปรับ `md:` `dark:` ได้ และ CSS ในคอมโพเนนต์ยังทับได้
- CSS ในคอมโพเนนต์เก็บเฉพาะส่วนที่ซับซ้อนหรือเฉพาะหน้า ค่าตัวเลขให้ใช้ `var(--text-*)`, `var(--space-*)`, `var(--radius-*)`
- `npm run check:styles` กันสี hex ใหม่ใน `styles:` (ฐานเดิมอยู่ใน `scripts/style-hex-baseline.json`) และ `scripts/tokenize-styles.ps1` ใช้ปรับค่าตัวเลขเดิมเป็นโทเคนเป็นชุด

## สิ่งที่ตั้งใจยังไม่ใส่

- PWA จนกว่าจะมีโฮสต์จริง
- ย้ายฟอร์ม Syncfusion ทั้งหน้าไป Signal Forms
- ชุด auth, i18n, กริด และธีมจากเทมเพลตอื่นทั้งก้อน
