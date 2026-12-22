---
name: verify-enterprise-shell
description: Verify enterprise-shell changes with lint, unit tests, production build, and browser flows on http://127.0.0.1:4300. Use when finishing a feature, fixing a UI bug, or preparing a commit in this repo.
---

# ตรวจงานใน Enterprise Shell

## คำสั่ง

```powershell
npm run lint
npm run check:styles
npm test -- --watch=false
npm run build
```

แอปพัฒนา: `npm start` แล้วเปิด `http://127.0.0.1:4300`

## โฟลว์ที่ควรไล่เมื่อแตะหน้าจอ

1. เข้าสู่ระบบด้วยบทบาทผู้ดูแล หัวหน้าทีม และสมาชิกเมื่อเกี่ยวกับสิทธิ์
2. เปิดหน้าที่แก้ แล้วไล่สถานะโหลด ว่าง ผิดพลาด และสำเร็จ
3. ถ้าแตะรายการ ให้ค้นหา เรียง แบ่งหน้า ส่งออก และลบผ่านกล่องยืนยัน
4. ถ้าแตะฟอร์ม ให้ตรวจว่าข้อผิดพลาดโผล่หลังออกจากช่องหรือหลังส่ง
5. ถ้าแตะภาษา ให้สลับไทย/อังกฤษที่หน้าตั้งค่า แล้วเปิดหน้าแรกกับรายการ
6. ถ้าแตะสไตล์หรือส่วนหัวหน้า ให้ดูทั้งโหมดสว่างและมืด และความกว้างมือถือ (ไม่มีแถบเลื่อนแนวนอน) โดยเปิด `/showcase/headers`
7. ถ้าแตะกล่องโต้ตอบ (`shared/ui/modal`) ให้เปิดที่ `/showcase/modal-blocks` ตรวจว่า Esc ปิดได้ ส่งไม่ผ่านแล้วโฟกัสช่องแรกที่ผิด รายการเลือกและปฏิทินของ Syncfusion ลอยเหนือกล่อง และที่กว้าง 390px เป็นแผ่นล่างโดยไม่มีแถบเลื่อนแนวนอน

## เกณฑ์ผ่าน

- lint, check:styles, test, build ผ่าน
- โฟลว์หลักของงานใช้ได้จริงในเบราว์เซอร์
- ไม่มีคีย์ Syncfusion หรือ `.env` ในไฟล์ที่จะคอมมิต
