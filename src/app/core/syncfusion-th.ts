import { IntlBase, L10n, loadCldr, setCulture } from '@syncfusion/ej2-base';

/**
 * Lean Thai UI text for the widgets this starter actually ships
 * (grid, pager, calendar, date picker, dropdowns, kanban, schedule, gantt),
 * plus a small Gregorian CLDR patch so month and weekday names render in Thai.
 */
const THAI_UI_TEXT = {
  grid: {
    EmptyRecord: 'ไม่พบข้อมูลที่ตรงกับเงื่อนไข',
    EmptyDataSourceError: 'ไม่พบข้อมูล',
    GroupDropArea: 'ลากหัวคอลัมน์มาวางที่นี่เพื่อจัดกลุ่ม',
    Item: 'รายการ',
    Items: 'รายการ',
    Search: 'ค้นหา',
    Excelexport: 'ส่งออก Excel',
    Csvexport: 'ส่งออก CSV',
    Columnchooser: 'เลือกคอลัมน์',
    ChooseColumns: 'เลือกคอลัมน์ที่แสดง',
    SearchColumns: 'ค้นหาชื่อคอลัมน์',
    SelectAll: 'เลือกทั้งหมด',
    FilterButton: 'กรอง',
    ClearButton: 'ล้างตัวกรอง',
    OKButton: 'ตกลง',
    CancelButton: 'ยกเลิก',
    SortAscending: 'เรียงน้อยไปมาก',
    SortDescending: 'เรียงมากไปน้อย',
    Equal: 'เท่ากับ',
    NotEqual: 'ไม่เท่ากับ',
    Contains: 'มีคำว่า',
    StartsWith: 'ขึ้นต้นด้วย',
    EndsWith: 'ลงท้ายด้วย',
    ConfirmDelete: 'ต้องการลบรายการนี้หรือไม่',
    CancelEdit: 'มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก ต้องการยกเลิกหรือไม่',
    EditFormTitle: 'รายละเอียดของ',
    AddFormTitle: 'เพิ่มรายการใหม่',
    BatchSaveConfirm: 'ต้องการบันทึกการเปลี่ยนแปลงหรือไม่',
    BatchSaveLostChanges: 'การเปลี่ยนแปลงที่ยังไม่ได้บันทึกจะหายไป ต้องการทำต่อหรือไม่',
    UnGroup: 'คลิกที่นี่เพื่อยกเลิกการจัดกลุ่ม',
    Matchs: 'ไม่พบผลลัพธ์',
    AutoFitAll: 'ปรับความกว้างอัตโนมัติทั้งหมด',
    AutoFit: 'ปรับความกว้างอัตโนมัติ',
    Export: 'ส่งออก',
    PdfExport: 'ส่งออก PDF',
    ExcelExport: 'ส่งออก Excel',
    EditRecord: 'แก้ไข',
    DeleteRecord: 'ลบ',
    Save: 'บันทึก',
    Cancel: 'ยกเลิก',
    Add: 'เพิ่ม',
    Edit: 'แก้ไข',
    Delete: 'ลบ',
    Update: 'อัปเดต',
    Refresh: 'รีเฟรช',
    Print: 'พิมพ์',
    MatchCase: 'ตรงตามตัวพิมพ์ใหญ่-เล็ก',
    Between: 'ระหว่าง',
    CustomFilter: 'กรองแบบกำหนดเอง',
    EnterValue: 'ป้อนค่า',
    GreaterThan: 'มากกว่า',
    LessThan: 'น้อยกว่า',
    GreaterThanOrEqual: 'มากกว่าหรือเท่ากับ',
    LessThanOrEqual: 'น้อยกว่าหรือเท่ากับ',
    NotContains: 'ไม่มีคำว่า',
    ClearFilter: 'ล้างตัวกรอง',
    NoResult: 'ไม่พบผลลัพธ์',
    Reset: 'คืนค่าเริ่มต้น',
  },
  pager: {
    currentPageInfo: 'หน้า {0} จาก {1}',
    totalItemsInfo: '({0} รายการ)',
    totalItemInfo: '({0} รายการ)',
    firstPageTooltip: 'หน้าแรก',
    lastPageTooltip: 'หน้าสุดท้าย',
    nextPageTooltip: 'หน้าถัดไป',
    previousPageTooltip: 'หน้าก่อนหน้า',
    nextPagerTooltip: 'ชุดหน้าถัดไป',
    previousPagerTooltip: 'ชุดหน้าก่อนหน้า',
    pagerDropDown: 'รายการต่อหน้า',
    pagerAllDropDown: 'รายการ',
    All: 'ทั้งหมด',
  },
  datepicker: {
    today: 'วันนี้',
    placeholder: 'เลือกวันที่',
  },
  calendar: {
    today: 'วันนี้',
  },
  kanban: {
    items: 'รายการ',
    min: 'ต่ำสุด',
    max: 'สูงสุด',
    cardsSelected: 'การ์ดที่เลือก',
    addTitle: 'เพิ่มการ์ด',
    editTitle: 'แก้ไขการ์ด',
    deleteTitle: 'ลบการ์ด',
    deleteContent: 'ต้องการลบการ์ดนี้หรือไม่',
    save: 'บันทึก',
    delete: 'ลบ',
    cancel: 'ยกเลิก',
    yes: 'ใช่',
    no: 'ไม่',
    close: 'ปิด',
    noCard: 'ไม่มีการ์ด',
    unassigned: 'ยังไม่ระบุ',
    cards: 'การ์ด',
  },
  schedule: {
    day: 'วัน',
    week: 'สัปดาห์',
    workWeek: 'วันทำงาน',
    month: 'เดือน',
    agenda: 'กำหนดการ',
    today: 'วันนี้',
    noEvents: 'ไม่มีนัด',
    emptyContainer: 'ไม่มีกิจกรรมในวันนี้',
    allDay: 'ทั้งวัน',
    start: 'เริ่ม',
    end: 'สิ้นสุด',
    more: 'เพิ่มเติม',
    close: 'ปิด',
    cancel: 'ยกเลิก',
    noTitle: '(ไม่มีหัวข้อ)',
    delete: 'ลบ',
    save: 'บันทึก',
    newEvent: 'กิจกรรมใหม่',
    title: 'หัวข้อ',
    moreDetails: 'รายละเอียดเพิ่มเติม',
    saveButton: 'บันทึก',
    cancelButton: 'ยกเลิก',
    deleteButton: 'ลบ',
    previous: 'ก่อนหน้า',
    next: 'ถัดไป',
    beginFrom: 'เริ่ม',
    endAt: 'ถึง',
    ok: 'ตกลง',
  },
  gantt: {
    emptyRecord: 'ไม่พบข้อมูล',
    id: 'รหัส',
    name: 'ชื่องาน',
    startDate: 'วันเริ่ม',
    endDate: 'วันสิ้นสุด',
    duration: 'ระยะเวลา',
    progress: 'ความคืบหน้า',
    dependency: 'ความสัมพันธ์',
    day: 'วัน',
    hour: 'ชั่วโมง',
    minute: 'นาที',
    days: 'วัน',
    hours: 'ชั่วโมง',
    minutes: 'นาที',
    task: ' งาน',
    tasks: ' งาน',
    zoomIn: 'ขยาย',
    zoomOut: 'ย่อ',
    zoomToFit: 'พอดีหน้า',
    expandAll: 'ขยายทั้งหมด',
    collapseAll: 'ย่อทั้งหมด',
    nextTimeSpan: 'ช่วงถัดไป',
    prevTimeSpan: 'ช่วงก่อนหน้า',
    okText: 'ตกลง',
    confirmDelete: 'ต้องการลบงานนี้หรือไม่',
    from: 'จาก',
    to: 'ถึง',
    start: 'เริ่ม',
    finish: 'สิ้นสุด',
    save: 'บันทึก',
    cancel: 'ยกเลิก',
    delete: 'ลบ',
  },
  dropdowns: {
    noRecordsTemplate: 'ไม่พบรายการ',
    actionFailureTemplate: 'โหลดรายการไม่สำเร็จ',
    selectAllText: 'เลือกทั้งหมด',
    unSelectAllText: 'ไม่เลือกทั้งหมด',
  },
};

const MONTHS_WIDE = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const MONTHS_ABBR = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const DAYS_WIDE = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
const DAYS_ABBR = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const DAYS_SHORT = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

const byMonth = (names: readonly string[]) => Object.fromEntries(names.map((name, index) => [String(index + 1), name]));
const byDay = (names: readonly string[]) => Object.fromEntries(DAY_KEYS.map((key, index) => [key, names[index]]));

type CalendarBag = {
  dates: {
    calendars: {
      gregorian: {
        months: unknown;
        days: unknown;
        dayPeriods: unknown;
        dateFormats: unknown;
        timeFormats: unknown;
        dateTimeFormats: unknown;
      };
    };
  };
};

/** Thai month/day names on Syncfusion's built-in en-US calendar skeleton. */
function buildThaiCldr(): { main: { th: CalendarBag } } {
  const base = JSON.parse(JSON.stringify(IntlBase.defaultObject)) as CalendarBag;
  const gregorian = base.dates.calendars.gregorian;
  const months = { abbreviated: byMonth(MONTHS_ABBR), narrow: byMonth(MONTHS_ABBR), wide: byMonth(MONTHS_WIDE) };
  const days = { abbreviated: byDay(DAYS_ABBR), narrow: byDay(DAYS_SHORT), short: byDay(DAYS_SHORT), wide: byDay(DAYS_WIDE) };
  gregorian.months = { format: months, 'stand-alone': months };
  gregorian.days = { format: days, 'stand-alone': days };
  gregorian.dayPeriods = { format: { wide: { am: 'ก่อนเที่ยง', pm: 'หลังเที่ยง' }, abbreviated: { am: 'AM', pm: 'PM' } } };
  gregorian.dateFormats = { full: 'EEEEที่ d MMMM y', long: 'd MMMM y', medium: 'd MMM y', short: 'd/M/yy' };
  gregorian.timeFormats = { full: 'HH:mm:ss', long: 'HH:mm:ss', medium: 'HH:mm:ss', short: 'HH:mm' };
  // Keep the stock skeletons (Ed, Hm, MMMEd ...) that charts and the scheduler ask for; the Thai list below only overrides some.
  const stockFormats = (gregorian.dateTimeFormats as { availableFormats?: Record<string, string> }).availableFormats ?? {};
  gregorian.dateTimeFormats = {
    full: '{1} {0}',
    long: '{1} {0}',
    medium: '{1} {0}',
    short: '{1} {0}',
    availableFormats: {
      ...stockFormats,
      y: 'y',
      yM: 'M/y',
      yMd: 'd/M/y',
      yMMM: 'MMM y',
      yMMMM: 'MMMM y',
      yMMMd: 'd MMM y',
      yMMMMd: 'd MMMM y',
      MMM: 'LLL',
      MMMM: 'MMMM',
      MMMd: 'd MMM',
      MMMMd: 'd MMMM',
      Md: 'd/M',
      d: 'd',
    },
  };
  return { main: { th: base } };
}

let registered = false;

export function registerThaiCulture(): void {
  if (registered) return;
  registered = true;
  L10n.load({ th: THAI_UI_TEXT, 'en-US': THAI_UI_TEXT });
  loadCldr(buildThaiCldr());
  setCulture('th');
}
