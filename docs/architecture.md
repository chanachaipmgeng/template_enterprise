# สถาปัตยกรรม

Enterprise Shell เป็นเทมเพลตฝั่งหน้าเว็บ ไม่มีแบ็กเอนด์ในรีโปนี้ แอปคุยกับชั้น API ของแต่ละฟีเจอร์ ซึ่งสลับระหว่างข้อมูลจำลองกับ HTTP ตาม `environment.useMockApi`

## ชั้นของแอป

```
login (guest)
  └─ app-shell (auth)
       ├─ home
       ├─ records
       ├─ catalog
       ├─ showcase
       └─ settings (admin, lead)
```

`authGuard` ส่งผู้ใช้ที่ยังไม่เข้าสู่ระบบไป `/login` พร้อม `returnUrl` ที่ผ่าน `safeReturnUrl` `guestGuard` กันผู้ที่เข้าสู่ระบบแล้วไม่ให้กลับหน้าเข้าสู่ระบบ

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
- ฟอร์มหลัก: signals คู่กับ `app-form-field`
- ตาราง: `app-sf-grid` โหมดลูกข่ายเป็นค่าเริ่ม รายการจริงเปิด `serverPaging`
- ยืนยันการทำลาย: `ConfirmService.ask()` ผ่าน host ในเชลล์
- ข้อความสองภาษา: `t()` และ `localeSignal()` ใน `src/app/core/i18n.ts`

## สิ่งที่ตั้งใจยังไม่ใส่

- PWA จนกว่าจะมีโฮสต์จริง
- ย้ายฟอร์ม Syncfusion ทั้งหน้าไป Signal Forms
- ชุด auth, i18n, กริด และธีมจากเทมเพลตอื่นทั้งก้อน
