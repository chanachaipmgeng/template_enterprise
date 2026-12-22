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

## เลย์เอาต์เชลล์

ผู้ใช้เลือกได้ที่แผงลักษณะหน้าจอ (`AppearanceService.layout`, คีย์ `es-layout`): `sidebar`, `rail`, `top`, `inset` และ `nested`

`nested` คือแถบข้าง 2 ชั้นตามตัวอย่าง Nested Sidebar ของ Syncfusion UI Kit

- ชั้น 1 `layout/nested-nav/nested-rail.ts` เป็นรางไอคอนกว้าง `--nest-rail` ไอคอนละกลุ่ม (พื้นที่ทำงาน, ชุดคอมโพเนนต์, จอตัวอย่าง, ตั้งค่าที่ปักไว้ล่าง) พร้อมปุ่มล็อก ออกจากระบบ และพับเมนู
- ชั้น 2 เป็นรายการลิงก์จริงของกลุ่มที่เปิดอยู่ ใช้ `.shell-nav__list` เดิม ตัวเลื่อน (pill) จึงใช้ตัววัดเดิม
- ข้อมูลกลุ่มมาจาก `layout/nav-groups.ts` (`navGroupsForRole`, `activeNavIds`) กลุ่มชุดคอมโพเนนต์ใช้ `/catalog?group=<id>` และหน้า catalog กรองรายการข้างตามพารามิเตอร์นี้
- คลิกไอคอนแล้วชั้น 2 เปลี่ยนกลุ่ม ถ้าพับอยู่จะกางออก (กลุ่มที่มีลิงก์เดียวจะไปหน้านั้นทันที) เมื่อเปลี่ยนหน้า ชั้น 2 กลับไปตามหน้าปัจจุบัน
- พับ/กางด้วยปุ่มบนราง `[` หรือ `Ctrl+B` ความกว้างพับเหลือเฉพาะราง บนจอมือถือใช้ลิ้นชักแบบแบนเหมือนเดิม
- ความกว้างมาจากโทเคน `--nest-rail` และ `--nest-panel` ใน `src/styles/tokens/_scale.scss`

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
- ช่องค้นหาที่มีรายการผลลัพธ์: 5 แบบใน `src/app/shared/ui/search` ใช้ป๊อปอัป ARIA combobox ร่วมกัน (ดูตัวอย่างที่ `/showcase/search`)
- การแบ่งหน้า: `app-pagination` ใน `src/app/shared/ui/pagination` เลือกหน้าด้วยวงกลมที่เลื่อนตาม (ใช้ `appLiquidIndicator`) พร้อมจำนวนต่อหน้าและสรุป (ดูตัวอย่างที่ `/showcase/pagination`)
- คะแนนและรีวิว: `src/app/shared/ui/rating` มีดาว ตัวเลือกหน้าตา/เลข แท่งคะแนน ปุ่มถูกใจ และบล็อกประกอบ 4 แบบ (สรุป การ์ดรีวิว แบบสอบถาม คะแนนตามหมวด) ดูที่ `/showcase/reviews`
- บล็อกกราฟ: `src/app/shared/ui/chart` มีการ์ด คำอธิบายสีที่กดซ่อนชุดข้อมูล สวิตช์ช่วงเวลา และบล็อกกราฟแท่ง เส้น พื้นที่ไล่สี จุดกระจาย 7 แบบ วาดด้วย `app-sf-chart` ดูที่ `/showcase/chart-blocks`
- บล็อกปฏิทิน: `src/app/shared/ui/calendar` มีการ์ด ตารางเดือนพร้อมจุดบอกวันที่มีรายการ รายการของวัน และบล็อกดูด่วน รายการประชุม งานที่ต้องทำ ไทม์ไลน์การลา 4 แบบ ใช้ `app-sf-calendar` ดูที่ `/showcase/calendar-blocks`
- บล็อกตาราง: `src/app/shared/ui/grid-blocks` มีโครงการ์ด เซลล์คน ปุ่มท้ายแถว ปุ่มสิทธิ์ แถบเลือกหลายแถว และบล็อกลูกค้าเป้าหมาย งานแจ้งซ่อม ใบแจ้งหนี้ ทรัพย์สิน ผลงานทีมขาย สิทธิ์การใช้งาน 6 แบบ ใช้ `app-sf-grid` ผิวกลางอยู่ที่ `src/styles/sf/_grid.scss` ดูที่ `/showcase/grid-blocks`
- บล็อกสถิติ: `src/app/shared/ui/stat` มีการ์ดตัวเลข `app-stat-card` ป้ายเปลี่ยนแปลง `app-stat-change` แถวการ์ด `app-stat-grid` และบล็อกเส้นแนวโน้ม `app-stat-spark` กับความคืบหน้าเป้าหมาย `app-stat-goal` รวม 12 แบบ ตัวช่วยคำนวณอยู่ที่ `stat-model.ts` ดูที่ `/showcase/stat-blocks`
- บล็อกแจ้งเตือน: `src/app/shared/ui/notification` มีโครงแผง `app-notification-panel` แถวแจ้งเตือน แท็บ กระดิ่ง และการ์ดแจ้งเตือนในหน้า รวม 10 แบบ (แผงสามแบบ แถบข้างสองแบบ การ์ดห้าแบบ) ตัวช่วยคำนวณอยู่ที่ `notification-model.ts` ประวัติของกระดิ่งอยู่ที่ `core/notification-center.ts` เก็บใน `sessionStorage` คีย์ `es-notices` และ `ShellNotice` เพิ่มทุกข้อความเข้าไปด้วย ดูที่ `/showcase/notification-blocks`
- บล็อกตัวกรอง: `src/app/shared/ui/filter` มีช่องกรอง `app-filter-fields` (8 ชนิดจาก `FilterFieldDef`) กรอบ `app-filter-frame` ส่วนพับเก็บ `app-filter-accordion` และบล็อก 8 แบบใน `variants/` ตัวช่วยล้วนอยู่ที่ `filter-model.ts` และค่าร่างของบล็อกอยู่ที่ `filter-state.ts` ดูที่ `/showcase/filter-blocks`
- บล็อกรายการ: `src/app/shared/ui/list` มีกรอบ `app-list` แถว `app-list-row` (ช่อง lead, afterTitle, trail) ชิ้นส่วน `app-list-check` `app-list-action` `app-list-menu` `app-list-lead` `app-list-glyph` และบล็อก 11 แบบใน `variants/` ตัวช่วยล้วนอยู่ที่ `list-model.ts` (`moveItem`, `toggleId`, `searchItems`, `cartTotals`) ข้อมูลที่แก้ได้ใช้ `model()` เขียนกลับที่ `items` ดูที่ `/showcase/list-blocks`
- บล็อกไทล์: `src/app/shared/ui/tile` มีไทล์ `app-tile` (ช่อง lead, head, meta, trail, foot) ตาราง `app-tile-grid` (`list` หรือ `grid`) แถบเครื่องมือ `app-tile-toolbar` ข้อเท็จจริง `app-tile-meta` ตัวเลือก `app-tile-select` ค้นหาและสวิตช์ใน `tile-controls.ts` และบล็อก 5 แบบใน `variants/` ตัวช่วยล้วนอยู่ที่ `tile-model.ts` (`filterTickets`, `filterProducts`, `filterTransactions`, `filterJobs`, `nextVisible`) ใช้ชิ้นส่วนของ `shared/ui/list` ร่วมกัน ดูที่ `/showcase/tile-blocks`
- บล็อกการ์ด: `src/app/shared/ui/content-card` มีการ์ด `app-content-card` (ช่อง media, head, eyebrow, foot และเนื้อหา; `stack`, `split-start`, `split-end` พับเป็นแนวตั้งเมื่อแคบกว่า 420px) ภาพปกสี `app-card-media` ผู้เขียน `app-card-author` กลุ่มอวาตาร์ `app-card-avatars` รายการข้อดี `app-card-benefits` ลิงก์ `app-card-link` และบล็อก 8 ตัวใน `variants/` ครอบคลุม 15 แบบ ตัวช่วยล้วนอยู่ที่ `card-model.ts` (`toneAt`, `avatarStack`, `formatCardDate`, `headingLevel`) ใช้ `app-tile-grid` เป็นตารางและ `app-rating-stars` ร่วมกับบล็อกอื่น ดูที่ `/showcase/card-blocks`
- บล็อกกล่องโต้ตอบ: `src/app/shared/ui/modal` มีกรอบ `app-modal` (ห่อ `app-sf-dialog` ใส่หัวเรื่องเอง เนื้อหาเลื่อน ท้ายกล่อง `app-modal-actions`) ชิ้นส่วน `app-modal-form` (1 หรือ 2 คอลัมน์) `app-modal-group` กับ `app-modal-row` (ป้ายซ้าย) `app-modal-collapse` (พับเก็บด้วยแอนิเมชันความสูง) `app-modal-nav` (แถบข้างแบบแท็บแนวตั้ง) และ `app-modal-photo` กับตัวช่วยบริสุทธิ์ใน `modal-model.ts` มี 11 แบบใน `variants/` (ติดต่อ ส่วนตัว สมาชิกทีม จัดการสิทธิ์ ประสบการณ์ ธุรกรรม ติดตามฟีเจอร์ แท็บตั้งค่า ตั๋ว บัญชีของฉัน ความคิดเห็น) ดูที่ `/showcase/modal-blocks` เนื้อหาสร้างเมื่อเปิดครั้งแรกผ่าน `modal.mounted()` และเริ่มใหม่ทุกครั้ง ช่องไล่เข้าด้วย `ui-modal-stack` ส่งไม่ผ่านใช้ `reject()` กับ `ui-shake` จอแคบเป็นแผ่นล่าง บัญชีของฉันกับส่งความคิดเห็นเปิดจากเมนูผู้ใช้ใน `app-shell`
- บล็อกคำถามที่พบบ่อย: `src/app/shared/ui/faq` มี `app-faq-list` (อะคอร์เดียนจาก `FaqItem[]` เปิดทีละข้อหรือหลายข้อ เลื่อนด้วยลูกศร) `app-faq-item` (คำตอบคลี่ด้วย `grid-template-rows` ขีดคำค้นด้วย `mark`) `app-faq-search` `app-faq-tags` `app-faq-vote` และ `app-faq-ai-answer` (พิมพ์คำตอบทีละตัวอักษร) กับตัวช่วยบริสุทธิ์ใน `faq-model.ts` มี 6 แบบใน `variants/` (`faq-basic` `faq-search-tags` `faq-categories` `faq-ai-ask` `faq-support` `faq-columns`) ดูที่ `/showcase/faq-blocks` ผู้ช่วย AI จับคู่ด้วยคู่ตัวอักษร (ใช้ได้กับภาษาไทยที่ไม่มีเว้นวรรค) ทำงานในเครื่องจึงไม่ต้องมีบริการภายนอก
- บล็อกอีเมล: `src/app/shared/ui/email` มี `app-email-recipients` (ชิปผู้รับ Enter คอมมา เซมิโคลอน วรรค หรือวางหลายรายการ ชิปที่ไม่ใช่อีเมลมีคำกำกับ) `app-email-attachments` (ปุ่มแนบกับโซนลากวาง มิเตอร์ขนาดรวม 10 MB) `app-email-compose` (ผู้ส่ง ผู้รับ Cc Bcc ที่คลี่ด้วย `grid-template-rows` หัวข้อ ตัวแก้ไข rich text ไฟล์แนบ ส่ง และทิ้งร่างที่ถามยืนยัน) กับตัวช่วยบริสุทธิ์ใน `email-model.ts` มี 2 แบบสำเร็จใน `variants/` (`email-compose-modal` `email-inbox`) กับฟอร์มเปล่าและฟอร์มตอบกลับที่เติมผ่าน `initial` รวม 4 แบบ ดูที่ `/showcase/email-blocks` ข้อมูลตัวอย่างอยู่ใน `email-samples.ts`
- บล็อกแชต AI: `src/app/shared/ui/ai-chat` มี `app-chat` (เธรดข้อความ `role="log"` สถานะกำลังคิดเป็นจุด 3 จุด คำตอบไหลทีละช่วง เลื่อนตามเมื่อผู้อ่านอยู่ท้ายเธรดเท่านั้น ปุ่มหยุด ถามใหม่ และดาวน์โหลดบทสนทนา) `app-chat-message` (ฟองผู้ใช้กับคำตอบ AI แก้พรอมต์ในที่ด้วย Esc ยกเลิก Ctrl+Enter บันทึก) `app-chat-actions` (ถูกใจ ไม่ถูกใจ แก้ คัดลอก แชร์ ดาวน์โหลด ถามใหม่ ด้วย `aria-pressed`) และ `app-chat-composer` (ช่องพิมพ์ที่ขยายเอง Enter ส่ง Shift+Enter ขึ้นบรรทัดใหม่ ไม่ส่งระหว่างพิมพ์ด้วย IME แนบรูป) กับตัวช่วยบริสุทธิ์ใน `ai-chat-model.ts` มี 4 แบบใน `variants/` (`chat-basic` `chat-visual` `chat-history` `chat-panel`) ดูที่ `/showcase/ai-chat-blocks` คำตอบมาจากฟังก์ชัน `assist` (`ChatAssist`) ตัวอย่างใน `ai-chat-samples.ts` ใช้ `SfAiMockService` ในเครื่อง การแก้พรอมต์ตัดคำตอบที่ตามหลังทิ้งแล้วถามใหม่ และ `chat-history` สร้าง `app-chat` ใหม่ต่อบทสนทนา
- บล็อกกล่องโต้ตอบ AI: `src/app/shared/ui/ai-dialog` มี `app-ai-image-upload` (กล่องลากวางกับปุ่มเลือกไฟล์ที่ใช้คีย์บอร์ดได้ รับ JPG PNG SVG ไม่เกิน 5 MB พรีวิวเป็น object URL ที่คืนเมื่อเปลี่ยนหรือถูกทำลาย) และ 3 กล่องบน `app-modal` ใน `variants/`: `ai-design-dialog` (`app-sf-stepper` 2 ขั้น ชื่อกับประเภทงาน แล้วรูปอ้างอิงกับพรอมต์ กดสร้างแล้วมีสถานะกำลังสร้าง `role="status"` ตามด้วยภาพ SVG ที่วาดในเครื่องจาก hash ของคำขอ สร้างใหม่ ดาวน์โหลด หรือใช้ดีไซน์) `ai-feedback-dialog` (ช่องติ๊กเหตุผลกับข้อความเพิ่ม ส่งเมื่อมีอย่างน้อยหนึ่งอย่าง) และ `ai-share-dialog` (ตัวเลือกพรอมต์เดียวหรือทั้งแชต สร้างลิงก์ คัดลอกด้วย `copyText` และปุ่มสร้างหน้าสาธารณะที่กดไม่ได้จนกว่าจะมีลิงก์ เปลี่ยนตัวเลือกแล้วล้างลิงก์) ตัวช่วยบริสุทธิ์อยู่ใน `ai-dialog-model.ts` ดูที่ `/showcase/ai-dialog-blocks`
- บล็อกการ์ดพรอมต์ AI: `src/app/shared/ui/ai-prompt-card` มี `app-prompt-card` (พื้นผิวกระจก `ui-panel` เล่น `ui-rise` ที่ host กับ `ui-lift` ที่ชั้นใน และมีกรอบโฟกัสรอบทั้งใบด้วย `:has(:focus-visible)`) `app-prompt-card-grid` (คอลัมน์ `auto-fill` ที่พับเป็นคอลัมน์เดียวบนจอแคบ สลับเป็นตัวหน่วง `app-sf-skeleton` เมื่อ `loading` หรือข้อความว่างเมื่อ `empty`) `app-prompt-card-icon` และ 4 แบบใน `variants/`: `prompt-card-topics` (ปุ่มเดียวต่อใบ `aria-pressed` กดซ้ำเพื่อยกเลิก) `prompt-card-saved` (บุ๊กมาร์กสลับได้ ปุ่มใช้นับเพิ่มใน `[(prompts)]` ช่องค้นหากับชิป "เฉพาะที่บันทึกไว้" บรรทัดจำนวนที่แสดง และข้อความสถานะ `aria-live`) `prompt-card-compact` (ปุ่มวิทยุเนทีฟที่ซ่อนด้วย `ui-visually-hidden` ในกลุ่ม `role="radiogroup"` ลูกศรเลื่อนตัวเลือก) และ `prompt-card-visual` (ภาพปกจาก `app-card-media` ปุ่มใช้กับคัดลอกด้วย `copyText`) ตัวช่วยบริสุทธิ์อยู่ใน `ai-prompt-card-model.ts` ข้อมูลตัวอย่างภาษาไทยอยู่ใน `ai-prompt-card-samples.ts` ดูที่ `/showcase/ai-prompt-card-blocks`
- พื้นหลังและหน้า login: พื้นหลังแอปเป็นแสงออโรราเบลอ (`--atmosphere-a..d`, `--atmosphere-drift` ใน `_atmosphere.scss` และ `_semantic.scss`) ค่าเริ่มต้นของลักษณะเชลล์ (เลย์เอาต์ `inset` ส่วนหัวแบบ `glass`) อยู่ที่ `APPEARANCE_DEFAULTS` ใน `src/app/core/appearance.ts` และปุ่มคืนค่าเริ่มต้นตั้งตามนี้ เลย์เอาต์ `inset` โปร่งใสและแผงเนื้อหาเป็นกระจกฝ้า การ์ดใช้ `--surface-glass` หน้า login เป็นการ์ดกระจกกลางหน้าจอพร้อมตัวเลือกบทบาทและแอนิเมชันไล่เข้า
- เลย์เอาต์เริ่มต้นคือ `floating` (แบบ Sylva overview) แถบข้างเป็นแผงกระจก ส่วนหัวไม่มีแถบ เนื้อหาวางบนพื้นหลังออโรราตรงๆ ท้ายแถบข้างมีแถวลักษณะหน้าจอ สวิตช์โหมดมืด และการ์ดผู้ใช้ (เมนูล็อกและออก) ส่วนหัวหน้าแบบ `app-page-head` เปลี่ยนเป็นหัวข้อทักทายใต้เส้นเน้นเมื่ออยู่ใน `floating` ค่าเริ่มต้นทั้งหมดอยู่ที่ `APPEARANCE_DEFAULTS` ใน `src/app/core/appearance.ts`
- เชลล์ไม่มีท้ายหน้า (footer) พื้นที่เลื่อนคือ `.shell-main` เต็มความสูง หน้าที่เลือกดูและปรับแต่งไปพร้อมกัน (`/showcase`, `/catalog`) ใช้ `<app-page-workspace fit>` ให้เมนูกับเนื้อหาเลื่อนแยกกันเต็มความสูงบนเดสก์ท็อป (กว้าง ≥1100px สูง ≥560px) และให้แผงควบคุมที่ต้องอยู่ข้างตัวอย่างใช้ `position: sticky` กับ `--ws-pane-h` ส่วนแผงลักษณะหน้าจอ (`AppearanceService.inspectorOpen`) จอดชิดขวาแล้วดันเนื้อหาเข้ามา ไม่มีฉากมืดบนเดสก์ท็อป
- การเคลื่อนไหวของเลย์เอาต์ (แผงข้าง แถบข้างพับ แผงปรับลักษณะ) ใช้โทเคน `--ui-dur-layout` กับ `--ui-ease-layout` ซึ่งโหมดลดการเคลื่อนไหวตั้งเป็น 0ms ให้เอง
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
- `src/styles/patterns.css` คลาสกลาง `ui-glass-card`, `ui-panel`, `ui-tag`, `ui-chip`, `ui-pill`, `ui-brand-mark`, `ui-eyebrow`, `ui-heading-1/2`, `ui-lead`, `ui-gradient-text`, `ui-stack`, `ui-cluster`, `ui-grid-2/3`, `ui-form-grid`, `ui-header-*` (บาร์ แถว กลุ่ม ชื่อ และช่องของส่วนหัวหน้า) อยู่ใน layer `utilities` จึงใช้ร่วมกับตัวปรับ `md:` `dark:` ได้ และ CSS ในคอมโพเนนต์ยังทับได้
- ตัวช่วยเล็ก `ui-fade` `ui-spin` `ui-visually-hidden` `ui-code` และโทเคน `--scrim` (ฟิล์มมืดหลังลิ้นชัก) อยู่ที่ไฟล์เดียวกันกับ `src/styles/tokens/_scale.scss` ป๊อปอัป Syncfusion เป็นกระจกจาก `src/styles/sf/_components.scss` และการเคลื่อนไหวของเชลล์ใช้ `--ui-dur-layout` กับ `--ui-ease-layout`
- CSS ในคอมโพเนนต์เก็บเฉพาะส่วนที่ซับซ้อนหรือเฉพาะหน้า ค่าตัวเลขให้ใช้ `var(--text-*)`, `var(--space-*)`, `var(--radius-*)`
- `npm run check:styles` กันสี hex ใหม่ใน `styles:` (ฐานเดิมอยู่ใน `scripts/style-hex-baseline.json`) และ `scripts/tokenize-styles.ps1` ใช้ปรับค่าตัวเลขเดิมเป็นโทเคนเป็นชุด

## สิ่งที่ตั้งใจยังไม่ใส่

- PWA จนกว่าจะมีโฮสต์จริง
- ย้ายฟอร์ม Syncfusion ทั้งหน้าไป Signal Forms
- ชุด auth, i18n, กริด และธีมจากเทมเพลตอื่นทั้งก้อน
