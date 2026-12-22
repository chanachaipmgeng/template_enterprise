# คู่มือเอเจนต์สำหรับ Enterprise Shell

อ่านไฟล์นี้ก่อนแก้โค้ด แล้วทำตามกฎใน `.cursor/rules/` และสกิลใน `.cursor/skills/` เมื่อตรงกับงาน

## โปรเจกต์นี้คืออะไร

เทมเพลต Angular 22 แบบ standalone + signals + OnPush สำหรับแอปองค์กร ใช้ Syncfusion ผ่านตัวห่อ `app-sf-*` ธีม Obsidian Royal และข้อความไทยเป็นค่าเริ่มต้น

เซสชันเดโมเก็บใน `sessionStorage` คีย์ `es-session` ข้อมูลเริ่มต้นมาจาก mock API เมื่อ `environment.useMockApi` เป็น `true`

## โครงสร้างที่ต้องรักษา

| พื้นที่ | หน้าที่ |
| --- | --- |
| `src/app/core` | session, guards, interceptor, i18n, notice, confirm, validators |
| `src/app/layout` | เชลล์ เมนู (รวมแถบข้าง 2 ชั้น `nested` และ `nav-groups.ts`) toast และ confirm host |
| `src/app/features` | หน้า lazy ของผลิตภัณฑ์ |
| `src/app/shared/sf` | ตัวห่อ Syncfusion |
| `src/app/shared/ui` | ชิ้นส่วนหน้า เช่น form-field, page-status, confirm dialog |

## กติกาหลัก

- หน้าฟีเจอร์ใช้ `app-sf-*` แทนการผูก Syncfusion ตรง ยกเว้นจอ showcase ที่ประเมินของใหม่
- รายการฝั่งเซิร์ฟเวอร์ใช้ `ListQuery` / `ListPage` และ `app-sf-grid` โหมด `serverPaging`
- ซ่อนปุ่มตามบทบาทด้วย `*appHasRole` คู่กับ `roleGuard`
- คำขอดูข้อมูลที่หน้าโชว์ `PageStatus` เองให้ตั้ง `skipGlobalErrorToast()`
- ยืนยันการทำลายข้อมูลผ่าน `ConfirmService`
- ตรวจเบอร์ไทยและเลขบัตรด้วย `thai-validators` แล้วส่งข้อความเข้า `app-form-field` หลังผู้ใช้โต้ตอบ
- ดาวน์โหลดไฟล์ผ่าน `file-download` และใส่ UTF-8 BOM เมื่อเป็น CSV
- สไตล์ใช้ Tailwind 4 (ไม่มี preflight) กับโทเคนใน `src/styles/tokens` ใช้คลาส `ui-*` จาก `src/styles/patterns.css` ก่อนเขียน CSS ในคอมโพเนนต์ และใช้ `var(--text-*)`, `var(--space-*)`, `var(--radius-*)` ห้ามเพิ่มสี hex ใหม่ใน `styles:` (ตรวจด้วย `npm run check:styles`)
- หน้าที่ต้องมีแท็บ ตัวกรอง เส้นทาง หรือปุ่มลัดเหนือเนื้อหา ใช้ส่วนหัวใน `src/app/shared/ui/page-header` (13 แบบ ดูที่ `/showcase/headers`) แทนการเขียนแถบเอง
- ช่องค้นหาที่เปิดรายการผลลัพธ์ใต้ช่อง ใช้ `src/app/shared/ui/search` (5 แบบ ดูที่ `/showcase/search`) แทนการเขียนป๊อปอัปเอง
- ตัวควบคุมการแบ่งหน้าที่ต้องการเลขหน้า จำนวนต่อหน้า และสรุป ใช้ `src/app/shared/ui/pagination` (`app-pagination` ดูที่ `/showcase/pagination`) ส่วนตาราง Syncfusion ยังใช้ตัวแบ่งหน้าของ `app-sf-grid`
- ดาวคะแนน สรุปคะแนน การ์ดรีวิว และแบบสอบถามความพึงพอใจ ใช้ `src/app/shared/ui/rating` (6 แบบ ดูที่ `/showcase/reviews`) แทนการเขียนเอง และไม่ใช้ `app-sf-rating`
- กราฟที่ต้องมีการ์ด ตัวเลขหลัก ตัวกรอง และคำอธิบายสี ใช้บล็อกใน `src/app/shared/ui/chart` (7 แบบ ดูที่ `/showcase/chart-blocks`) ซึ่งวาดด้วย `app-sf-chart` ซ่อนชุดข้อมูลด้วยการตัดออกจาก `series` ไม่ตั้ง `visible: false`
- ปฏิทินที่ต้องมีรายการของวัน งานที่ต้องทำ หรือไทม์ไลน์ ใช้บล็อกใน `src/app/shared/ui/calendar` (4 แบบ ดูที่ `/showcase/calendar-blocks`) ซึ่งใช้ `app-sf-calendar` เป็นตารางเดือน
- ตารางข้อมูลที่ต้องมีเลือกหลายแถว ตัวกรองสถานะ สรุปยอด แก้ไขและลบ จัดอันดับ หรือเมทริกซ์สิทธิ์ ใช้บล็อกใน `src/app/shared/ui/grid-blocks` (6 แบบ ดูที่ `/showcase/grid-blocks`) ซึ่งใช้ `app-sf-grid` ผิวและการไล่แถวเข้าอยู่ใน `src/styles/sf/_grid.scss` ส่วนบล็อกตั้ง `motion: 'none'` ให้ตัวห่อเอง
- ตัวเลขสถิติที่ต้องมีป้ายเปลี่ยนแปลงเทียบช่วงก่อน ไอคอน เส้นแนวโน้ม หรือความคืบหน้าเป้าหมาย ใช้บล็อกใน `src/app/shared/ui/stat` (12 แบบ ดูที่ `/showcase/stat-blocks`) แทนการเขียนการ์ดตัวเลขเอง ส่วน `app-kpi-stat` ยังใช้ในหน้าแรก
- แผงแจ้งเตือน แถบข้างแจ้งเตือน และการ์ดแจ้งเตือนในหน้า (ยืนยัน โปรโมต ข้อผิดพลาด) ใช้บล็อกใน `src/app/shared/ui/notification` (10 แบบ ดูที่ `/showcase/notification-blocks`) กระดิ่งบนส่วนหัวเปิดแผง `app-notification-panel-tabs` จากประวัติใน `NotificationCenter` (`core/notification-center.ts`) และทุก `ShellNotice` ถูกเก็บเข้าประวัตินี้ด้วย ส่วนโทสต์ลอยของเชลล์ยังเป็น `ejs-toast` เดิม
- แผงตัวกรองที่ต้องมีรายการเลือก ชิป ช่องติ๊ก สวิตช์ แถบเลื่อน เงื่อนไขขั้นสูง ค้นหา หรือส่วนพับเก็บ ใช้บล็อกใน `src/app/shared/ui/filter` (8 แบบ ดูที่ `/showcase/filter-blocks`) นิยามช่องด้วย `FilterFieldDef` ให้ `app-filter-fields` วาด แล้วรับค่าที่ `applied` อย่าเขียนแผงตัวกรองเอง ส่วน `app-filter-chips` เดิมเป็นชิปเลือกข้อเดียวบนส่วนหัวหน้า
- รายการที่ต้องมีแถวพร้อมช่องติ๊ก ดาว อวาตาร์ ปุ่มตอบกลับ จำนวนที่ยังไม่อ่าน ตะกร้าสินค้า ค้นหาแล้วเลือก หรือจัดลำดับด้วยการลาก ใช้บล็อกใน `src/app/shared/ui/list` (11 แบบ ดูที่ `/showcase/list-blocks`) ประกอบจาก `app-list` กับ `app-list-row` อย่าเขียนแถวเอง ส่วน `app-sf-listview` ยังใช้กับรายการข้อมูลธรรมดา แถวเลือกมีแถบหน้าแถว ยังไม่อ่านเป็นตัวหนาพร้อมจุด และการจัดลำดับต้องมีทางคีย์บอร์ดกับปุ่มสำหรับจอสัมผัสคู่กับการลากเสมอ
- รายการเป็นไทล์ (ตั๋วงานที่แก้ในไทล์ได้ สินค้าพร้อมใส่ตะกร้า ธุรกรรม จองรถโดยสาร หรือค้นหางานแบบโหลดเพิ่ม) ใช้บล็อกใน `src/app/shared/ui/tile` (5 แบบ ดูที่ `/showcase/tile-blocks`) ประกอบจาก `app-tile` กับ `app-tile-grid` และ `app-tile-toolbar` อย่าเขียนไทล์เอง ส่วนแถวบางๆ ที่ไม่ต้องมีส่วนท้ายใช้ `shared/ui/list` ไทล์ไม่ใช้รูปจากภายนอก ตัวเลือกในไทล์ใช้ `app-tile-select` (select เนทีฟ) ไม่ใช้ Syncfusion ต่อไทล์ ป้ายสถานะและความสำคัญต้องมีตัวอักษรกำกับ และปุ่มลบส่ง `removeRequested` ให้หน้าถามยืนยันผ่าน `ConfirmService`
- การ์ดเนื้อหา (บทความ สถานที่ ผู้เขียน ข้อดีพร้อมปุ่ม คะแนนรีวิว หรือภาพแยกซ้ายขวา) ใช้บล็อกใน `src/app/shared/ui/content-card` (15 แบบ ดูที่ `/showcase/card-blocks`) ประกอบจาก `app-content-card` กับ `app-card-media` `app-card-author` `app-card-avatars` `app-card-benefits` และ `app-card-link` อย่าเขียนการ์ดเอง ส่วน `app-section-card` ใช้กับแผงแดชบอร์ด และ `app-profile-card` ใช้กับข้อมูลบุคคล การ์ดไม่ใช้รูปจากภายนอก (ภาพปกเป็นแผ่นสีกับไอคอน) ปุ่มทุกปุ่มส่งเหตุการณ์กลับให้หน้า วางการไล่เข้า (`ui-rise`) ไว้ที่ตัวห่อการ์ด และการยกตอนชี้ (`ui-lift`) ไว้ที่พื้นผิวด้านใน เพราะแอนิเมชันที่ค้างค่าท้ายจะล็อก `transform` ของตัวที่ชี้ ตัวที่ต้องหายไปจากรายการใช้ `animate.leave="ui-leave"`
- กล่องโต้ตอบที่มีฟอร์ม (หนึ่งหรือสองคอลัมน์ อะคอร์เดียน รายการเลือก ตารางส่งออก แท็บ ตัวแก้ไขข้อความ หรือแถบข้างบัญชี) ใช้ `app-modal` ใน `src/app/shared/ui/modal` (11 แบบ ดูที่ `/showcase/modal-blocks`) ซึ่งห่อ `app-sf-dialog` จึงมีโฟกัสวน Esc และรายการลอยของ Syncfusion อยู่เหนือกล่อง อย่าใช้ `<dialog>` เนทีฟกับฟอร์มที่มีตัวเลือก Syncfusion เพราะรายการลอยจะไปอยู่หลังกล่อง สร้างเนื้อหาใต้ `@if (modal.mounted())` ให้เริ่มใหม่ทุกครั้งที่เปิด เมื่อส่งไม่ผ่านเรียก `modal.reject()` ให้กล่องสั่น (`ui-shake`) และโฟกัสช่องที่ผิด ฟอร์มในกล่องใช้ `app-modal-form` `app-modal-group` `app-modal-row` `app-modal-collapse` `app-modal-nav` ท้ายกล่องใช้ `app-modal-actions` ส่วนการยืนยันการทำลายข้อมูลยังเป็น `ConfirmService` บัญชีของผู้ที่ลงชื่อเข้าใช้ (`app-modal-account` เชื่อมกับ `SessionService` `PreferencesService` `ThemeService`) และส่งความคิดเห็น (`app-modal-feedback`) เปิดจากเมนูผู้ใช้ในเชลล์ และกล่องสร้างรายการใน records ใช้ `app-modal
- คำถามที่พบบ่อย (อะคอร์เดียน ค้นหาและแท็ก แยกตามหมวด ถามผู้ช่วย AI โหวตว่ามีประโยชน์พร้อมติดต่อทีมช่วยเหลือ หรือสองคอลัมน์) ใช้บล็อกใน `src/app/shared/ui/faq` (6 แบบ ดูที่ `/showcase/faq-blocks`) ส่ง `FaqItem[]` เข้า `app-faq-list` หรือแบบสำเร็จ อย่าเขียนอะคอร์เดียนเอง คำตอบคลี่ด้วยแอนิเมชันความสูง (`grid-template-rows`) และคำตอบที่ปิดเป็น `inert` ตัวช่วยบริสุทธิ์ (`filterFaq` `tagCounts` `rankFaq` `toggleOpenId`) อยู่ใน `faq-model.ts` ผู้ช่วย AI จับคู่ในเครื่องด้วยคู่ตัวอักษร (`rankFaq`) ไม่เรียกบริการภายนอก พิมพ์คำตอบทีละตัวอักษรและแสดงทันทีเมื่อลดการเคลื่อนไหว ส่วนเหตุการณ์ติดต่อทีมช่วยเหลือให้หน้าเปิดฟอร์มเอง
- อีเมล (เขียนอีเมลพร้อมผู้รับแบบชิป Cc Bcc และไฟล์แนบ ตอบกลับหรือส่งต่อ หน้าต่างข้อความใหม่ หรือกล่องจดหมายที่อ่าน ตอบ ติดดาว ลบ) ใช้บล็อกใน `src/app/shared/ui/email` (4 แบบ ดูที่ `/showcase/email-blocks`) ใช้ `app-email-compose` (รับ `initial` สำหรับตอบกลับหรือส่งต่อ และ `embedded` เมื่ออยู่ในกล่องโต้ตอบ) `app-email-compose-modal` หรือ `app-email-inbox` อย่าเขียนฟอร์มอีเมลเอง ตัวช่วยบริสุทธิ์ (`parseRecipients` `validateDraft` `messagesIn` `addAttachments`) อยู่ใน `email-model.ts` ผู้รับที่ไม่ใช่อีเมลต้องมีคำว่า "อีเมลไม่ถูกต้อง" กำกับ ไม่ใช้สีอย่างเดียว กดส่งทั้งที่ยังไม่ครบแล้วฟอร์มสั่นและโฟกัสช่องแรกที่ต้องแก้ ไฟล์แนบเก็บแค่ชื่อกับขนาด (รวมไม่เกิน 10 MB) บล็อกไม่ส่งอะไรออกไปจริง ให้หน้าต่อบริการเอง และตัวแก้ไขข้อความ `app-sf-rich-text-editor` ต้องมี `SF_RTE_TOOLBAR_PROVIDERS` คู่กับ `SF_RTE_SOURCE_PROVIDERS` ในคอมโพเนนต์ที่ใช้ ไม่งั้นตัวแก้ไขไม่แสดง
- แชต AI (ถามตอบ แก้พรอมต์ ถามใหม่ ปุ่มถูกใจ ไม่ถูกใจ คัดลอก แชร์ ดาวน์โหลด แนบรูป ประวัติสนทนา หรือแผงผู้ช่วยลอย) ใช้บล็อกใน `src/app/shared/ui/ai-chat` (4 แบบ ดูที่ `/showcase/ai-chat-blocks`) ใช้ `app-chat` (รับ `assist: ChatAssist` ที่คืน `Observable<ChatChunk>` เป็นข้อความสะสมจนถึงตอนนี้ และ `[(messages)]`) หรือ `app-chat-basic` `app-chat-visual` `app-chat-history` `app-chat-panel` อย่าเขียนแชตเอง ตัวช่วยบริสุทธิ์ (`editUserMessage` `withoutTrailingReplies` `setFeedback` `transcriptText` `groupSessionsByDay` `chatBlocks`) อยู่ใน `ai-chat-model.ts` คำตอบแสดงเป็นข้อความ (ไม่ render HTML) ตัวอย่างตอบจาก `SfAiMockService` ในเครื่องผ่าน `createSampleAssist` ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงส่ง `assist` เอง รูปแนบเป็น object URL ในเครื่อง ปุ่มทุกปุ่มมี `aria-label` และการคัดลอกต้องแจ้งทั้งสำเร็จและล้มเหลว ปุ่มหยุดตัดคำตอบที่กำลังมาแต่เก็บข้อความที่ได้ไว้ ส่วน `app-sf-ai-assistview` กับ `app-sf-chat-ui` ยังใช้กับหน้าที่ตั้งบน Syncfusion
- กล่องโต้ตอบ AI (ตัวสร้างดีไซน์สองขั้นพร้อมรูปอ้างอิง ข้อเสนอแนะเพื่อปรับปรุงคำตอบ หรือสร้างลิงก์แชร์หน้าสาธารณะ) ใช้บล็อกใน `src/app/shared/ui/ai-dialog` (3 แบบ ดูที่ `/showcase/ai-dialog-blocks`) ใช้ `app-ai-design-dialog` (ส่ง `generated`) `app-ai-feedback-dialog` (ส่ง `sent`) หรือ `app-ai-share-dialog` (ส่ง `created`) ทั้งหมดสร้างบน `app-modal` และรับ `[(open)]` อย่าเขียนกล่องเอง ตัวช่วยบริสุทธิ์ (`checkImage` `designIssues` `designSvg` `toggleReason` `canSendFeedback` `shareUrl`) อยู่ใน `ai-dialog-model.ts` รูปอ้างอิงใช้ `app-ai-image-upload` รับเฉพาะ JPG PNG SVG ไม่เกิน 5 MB และแจ้งไฟล์ที่ไม่ผ่านด้วยข้อความ ภาพที่ "สร้าง" วาดในเครื่องจากคำขอและลิงก์แชร์เป็นที่อยู่จำลอง ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงทำเองเมื่อรับ `generated` `sent` และ `created` ส่งไม่ครบกล่องสั่นและโฟกัสช่องที่ขาด และข้อเสนอแนะต่างจาก `app-modal-feedback` ที่เก็บคะแนนดาว
- การ์ดพรอมต์ AI (เลือกประเภทเนื้อหาที่ให้สร้าง พรอมต์ที่บันทึกไว้พร้อมค้นหากับบุ๊กมาร์ก บทบาทแบบกะทัดรัดที่เลือกได้ข้อเดียว หรือการ์ดมีภาพปกพร้อมปุ่มใช้และคัดลอก) ใช้บล็อกใน `src/app/shared/ui/ai-prompt-card` (4 แบบ ดูที่ `/showcase/ai-prompt-card-blocks`) ใช้ `app-prompt-card-topics` (ส่ง `picked`) `app-prompt-card-saved` (ถือ `[(prompts)]` ส่ง `used` กับ `savedChange`) `app-prompt-card-compact` (ส่ง `picked`) หรือ `app-prompt-card-visual` (ส่ง `used` กับ `copied`) ประกอบจาก `app-prompt-card` (พื้นผิวการ์ด) `app-prompt-card-grid` (คอลัมน์ ตัวหน่วงตอนโหลด และข้อความว่าง) กับ `app-prompt-card-icon` อย่าเขียนการ์ดเอง ทุกแบบรับ `loading` กับ `disabled` การ์ดที่เลือกได้เป็นปุ่มที่มี `aria-pressed` หรือปุ่มวิทยุจริง และมีป้าย "เลือกแล้ว" กำกับ ไม่ใช้สีอย่างเดียว ภาพปกวาดจากสีกับไอคอน ไม่ใช้รูปจากภายนอก ตัวช่วยบริสุทธิ์ (`toggleChoice` `filterPrompts` `toggleSaved` `bumpUses` `savedCount` `fillText`) อยู่ใน `ai-prompt-card-model.ts` ข้อความอยู่ในคีย์ `aiCard*` ของ `i18n.ts` ไม่มีอะไรออกจากเบราว์เซอร์ หน้าที่ต่อบริการจริงทำเองเมื่อรับ `picked` `used` และ `copied`
- พื้นหลังแอปเป็นแสงออโรราเบลอที่ค่อยๆ ลอย วาดใน `src/styles/tokens/_atmosphere.scss` จากโทเคน `--atmosphere-a` ถึง `--atmosphere-d` และ `--atmosphere-drift` (ตั้งเป็น `animation: none` เองเมื่อลดการเคลื่อนไหว) การ์ดและแผงใช้ `--surface-glass` เพื่อให้เห็นพื้นหลังทะลุ อย่าใส่พื้นทึบทับ `.shell` หน้า login เป็นการ์ดกระจกกลางหน้าจอใน `features/auth/login.ts`
- เลย์เอาต์เริ่มต้นคือ `floating` (แบบ Sylva overview) แถบข้างเป็นแผงกระจก ส่วนหัวไม่มีแถบ เนื้อหาวางบนพื้นหลังออโรราตรงๆ ท้ายแถบข้างมีแถวลักษณะหน้าจอ สวิตช์โหมดมืด และการ์ดผู้ใช้ (เมนูล็อกและออก) ส่วนหัวหน้าแบบ `app-page-head` เปลี่ยนเป็นหัวข้อทักทายใต้เส้นเน้นเมื่ออยู่ใน `floating` ค่าเริ่มต้นทั้งหมดอยู่ที่ `APPEARANCE_DEFAULTS` ใน `src/app/core/appearance.ts`
- เชลล์ไม่มีท้ายหน้า (footer) พื้นที่เลื่อนคือ `.shell-main` เต็มความสูง หน้าที่เลือกดูและปรับแต่งไปพร้อมกัน (`/showcase`, `/catalog`) ใช้ `<app-page-workspace fit>` ให้เมนูกับเนื้อหาเลื่อนแยกกันเต็มความสูงบนเดสก์ท็อป (กว้าง ≥1100px สูง ≥560px) และให้แผงควบคุมที่ต้องอยู่ข้างตัวอย่างใช้ `position: sticky` กับ `--ws-pane-h` ส่วนแผงลักษณะหน้าจอ (`AppearanceService.inspectorOpen`) จอดชิดขวาแล้วดันเนื้อหาเข้ามา ไม่มีฉากมืดบนเดสก์ท็อป
- การเคลื่อนไหวของเลย์เอาต์ (แผงข้าง แถบข้างพับ แผงปรับลักษณะ) ใช้โทเคน `--ui-dur-layout` กับ `--ui-ease-layout` ซึ่งโหมดลดการเคลื่อนไหวตั้งเป็น 0ms ให้เอง
- ตัวเลขตัวชี้วัดใช้ `appCountUp` (รับค่าที่จัดรูปแล้ว เช่น `92%` `฿1,279.00`) การ์ดหรือแถวที่ไล่เข้าทีละใบใช้ `ui-rise` กับ `[style.--i]` และบล็อกที่เล่นแอนิเมชันตอนแสดงครั้งแรกให้ห่อด้วย `@defer (on viewport)`
- motion ของคอมโพเนนต์ใช้คลาส `ui-motion` `ui-lift` `ui-press` `ui-pop` และโทเคน `--ui-dur` `--ui-ease` `--ui-dur-press` แทนการเขียนค่า `transition:` เอง โหมดลดการเคลื่อนไหวตั้ง `--ui-dur` เป็น 0ms ให้เองจึงไม่ต้องเพิ่มรายการยกเว้น
- แผงหรือบล็อกกระจกที่ไม่ใช่ Syncfusion ใช้คลาส `ui-panel` (ปรับ padding ด้วย `--panel-pad`) ป้ายเล็กอย่าง Preview ใช้ `ui-tag` ช่องกรอกแบบเนทีฟใช้ `class="e-input"` และปุ่ม `e-btn` แทนการเขียนสไตล์เอง ส่วน `e-card` ของ Syncfusion เป็นกระจกให้เองจาก `src/styles/sf/_components.scss`
- ตัวช่วยเล็กใน `patterns.css`: `ui-fade` (เลือนเข้า) `ui-spin` (หมุนโหลด) `ui-visually-hidden` (ซ่อนจากสายตาแต่ให้โปรแกรมอ่านหน้าจออ่านได้) และ `ui-code` (กล่องโค้ดตัวอย่างในจอ showcase) ใช้แทนการเขียน `@keyframes` `.visually-hidden` หรือกล่อง `pre` เอง ฟิล์มมืดหลังลิ้นชักกับพาเลตใช้โทเคน `--scrim` ผ่าน `color-mix(in srgb, var(--scrim) 55%, transparent)` ห้ามเขียน `#000` `#fff` หรือ `rgba()` ตรงๆ
- ป๊อปอัป Syncfusion (รายการเลือก ปฏิทินเลือกวัน เมนู ทูลทิป กล่องโต้ตอบ) เป็นกระจกให้เองจาก `src/styles/sf/_components.scss` โทสต์คงสีตามประเภทไว้และได้เฉพาะขอบ เงา และเบลอ ส่วนแผงที่ไม่ใช่ Syncfusion ใช้ `ui-panel`
- อย่าย้าย auth ของ MyHR, ngx-translate, ธีม M3, หรือ `BaseCrudListComponent` เข้ามาทั้งก้อน
- ยังไม่เปิด PWA จนกว่าจะมีโฮสต์จริง
- Signal Forms ใช้ได้กับฟอร์มสั้นบน Angular 22 แต่ฟอร์มหลักยังเป็น signals + `app-form-field`

## คำสั่งตรวจงาน

```powershell
npm run lint
npm run check:styles
npm test -- --watch=false
npm run build
```

แอปพัฒนาเปิดที่ `http://127.0.0.1:4300` หลัง `npm start`

## เอกสาร

- [README.md](README.md) — เริ่มใช้งาน
- [docs/architecture.md](docs/architecture.md) — สถาปัตยกรรม
- [docs/adding-features.md](docs/adding-features.md) — เพิ่มหน้า รายการ และตัวห่อ
- [src/app/shared/sf/README.md](src/app/shared/sf/README.md) — สัญญาตัวห่อ Syncfusion
