import { IntlBase, L10n, loadCldr, setCulture } from '@syncfusion/ej2-base';

/**
 * Lean Thai UI text for the widgets this starter actually ships
 * (grid, pager, calendar, date picker, dropdowns), plus a small Gregorian
 * CLDR patch so month and weekday names render in Thai.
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
export function buildThaiCldr(): { main: { th: CalendarBag } } {
  const base = JSON.parse(JSON.stringify(IntlBase.defaultObject)) as CalendarBag;
  const gregorian = base.dates.calendars.gregorian;
  const months = { abbreviated: byMonth(MONTHS_ABBR), narrow: byMonth(MONTHS_ABBR), wide: byMonth(MONTHS_WIDE) };
  const days = { abbreviated: byDay(DAYS_ABBR), narrow: byDay(DAYS_SHORT), short: byDay(DAYS_SHORT), wide: byDay(DAYS_WIDE) };
  gregorian.months = { format: months, 'stand-alone': months };
  gregorian.days = { format: days, 'stand-alone': days };
  gregorian.dayPeriods = { format: { wide: { am: 'ก่อนเที่ยง', pm: 'หลังเที่ยง' }, abbreviated: { am: 'AM', pm: 'PM' } } };
  gregorian.dateFormats = { full: 'EEEEที่ d MMMM y', long: 'd MMMM y', medium: 'd MMM y', short: 'd/M/yy' };
  gregorian.timeFormats = { full: 'HH:mm:ss', long: 'HH:mm:ss', medium: 'HH:mm:ss', short: 'HH:mm' };
  gregorian.dateTimeFormats = {
    full: '{1} {0}',
    long: '{1} {0}',
    medium: '{1} {0}',
    short: '{1} {0}',
    availableFormats: { yMd: 'd/M/y', yMMMd: 'd MMM y', MMM: 'LLL', MMMM: 'MMMM' },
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
