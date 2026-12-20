---
name: add-server-list
description: Add or extend a server-style list page with ListQuery, ListPage, app-sf-grid serverPaging, PageStatus, CSV export, and ConfirmService deletes. Use when building records-like tables, filters, paging, or export in enterprise-shell.
---

# เพิ่มหน้ารายการฝั่งเซิร์ฟเวอร์

ใช้หน้า `src/app/features/records/` เป็นแบบอย่าง

## ขั้นตอน

1. กำหนดชนิดแถวและ `api.list(query: ListQuery)` ที่คืน `ListPage<T>`
2. เมื่อ `useMockApi` เป็นจริง ให้กรองและตัดหน้าในเครื่อง เมื่อเป็นเท็จ ให้เรียก HTTP พร้อม `skipGlobalErrorToast()`
3. store ถือ `query`, `loading`, `error`, `items`, `total`
4. เปิด `app-sf-grid` ด้วย `serverPaging: true`, `totalCount`, `page` แล้วรับ `stateChange`
5. ส่งออก CSV ด้วย `exportCsv` จากแถวที่ตรงตัวกรอง
6. ลบรายการด้วย `await confirm.ask(...)` ก่อนเรียกลบ
7. ซ่อนปุ่มแก้ไขด้วย `*appHasRole`

## สัญญา

```ts
interface ListQuery {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  sortDir?: 'asc' | 'desc';
}

interface ListPage<T> {
  items: T[];
  total: number;
  statusCounts?: Record<string, number>;
}
```

แคตตาล็อกยังใช้กริดโหมดลูกข่ายได้ ไม่ต้องเปิด `serverPaging` ทุกตาราง
