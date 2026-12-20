import { signal } from '@angular/core';

export type Locale = 'th' | 'en';

const LOCALE_KEY = 'es-locale';

const th = {
  skipToContent: 'ข้ามไปยังเนื้อหา',
  productName: 'องค์กรเชลล์',
  workspace: 'พื้นที่ทำงาน',
  signOut: 'ออกจากระบบ',
  openMenu: 'เปิดเมนู',
  collapseMenu: 'พับเมนู',
  closeMenu: 'ปิดเมนู',
  toggleTheme: 'สลับโหมดสว่าง/มืด',
  cycleTemplate: 'สลับชุดสี',
  commandPalette: 'ค้นหาหน้าและคอมโพเนนต์',
  commandHint: 'Ctrl K',
  footerMeta: 'พื้นที่ทำงาน',
  catalogFooter: 'แคตตาล็อกคอมโพเนนต์',
  loading: 'กำลังโหลด',
  retry: 'ลองใหม่',
  emptyTitle: 'ยังไม่มีรายการ',
  errorTitle: 'โหลดข้อมูลไม่สำเร็จ',
  forbiddenTitle: 'ไม่มีสิทธิ์เข้าหน้านี้',
  forbiddenBody: 'บัญชีนี้ไม่มีสิทธิ์เปิดหน้าดังกล่าว กลับไปที่หน้าแรกหรือติดต่อผู้ดูแล',
  forbiddenLead: 'สิทธิ์ของบัญชีนี้ไม่ครอบคลุมหน้าดังกล่าว',
  notFoundTitle: 'ไม่พบหน้านี้',
  notFoundBody: 'เส้นทางนี้ไม่มีในเทมเพลต ตรวจที่อยู่หรือกลับไปที่หน้าแรก',
  notFoundLead: 'ตรวจที่อยู่แล้วลองอีกครั้ง',
  backHome: 'กลับหน้าแรก',
  loginTitle: 'เข้าสู่ระบบ',
  loginLead: 'เลือกบทบาทเดโมเพื่อดูเมนูและสิทธิ์ของเทมเพลต',
  loginAction: 'เข้าใช้แบบเดโม',
  loginEyebrow: 'เทมเพลตองค์กร',
  roleLabel: 'บทบาท',
  settingsTitle: 'ตั้งค่า',
  settingsLead: 'ธีม ความหนาแน่น ภาษา โมชัน การแจ้งเตือน และโปรไฟล์ของเทมเพลต',
  settingsSaved: 'ค่าที่เปลี่ยนในหน้านี้ถูกเก็บในเบราว์เซอร์ของเครื่องนี้',
  profile: 'โปรไฟล์',
  profileLead: 'บัญชีเดโมของเทมเพลต',
  name: 'ชื่อ',
  role: 'บทบาท',
  theme: 'ธีม',
  themeLead: 'โหมดสว่าง มืด และชุดสี',
  useLight: 'ใช้โหมดสว่าง',
  useDark: 'ใช้โหมดมืด',
  density: 'ความหนาแน่น',
  densityLead: 'ระยะห่างของหน้าจอ',
  comfortable: 'สบายตา',
  compact: 'กะทัดรัด',
  language: 'ภาษา',
  languageLead: 'ข้อความของเชลล์ หน้าเข้าสู่ระบบ และหน้าตั้งค่า',
  thai: 'ไทย',
  english: 'English',
  motion: 'โมชัน',
  motionLead: 'การเคลื่อนไหวของหน้า ลิ้นชัก และแผงค้นหา',
  motionSystem: 'ตามระบบ',
  motionReduce: 'ลดโมชัน',
  motionFull: 'เต็มที่',
  notices: 'การแจ้งเตือน',
  noticesLead: 'โทสต์เมื่อบันทึกหรือเกิดข้อผิดพลาด',
  showNotices: 'แสดงการแจ้งเตือน',
  navHome: 'หน้าแรก',
  navRecords: 'รายการ',
  navCatalog: 'ชุดคอมโพเนนต์',
  navShowcase: 'จอตัวอย่าง',
  navSettings: 'ตั้งค่า',
  navWorkspace: 'พื้นที่ทำงาน',
  roleAdmin: 'ผู้ดูแล',
  roleLead: 'หัวหน้าทีม',
  roleMember: 'สมาชิก',
  roleAdminName: 'ผู้ดูแลระบบ',
  roleLeadName: 'หัวหน้าทีม',
  roleMemberName: 'สมาชิกทีม',
  roleAdminHint: 'ตั้งค่า แคตตาล็อก และสิทธิ์ครบ',
  roleLeadHint: 'ติดตามงานทีมและเปิดหน้าตั้งค่าได้',
  roleMemberHint: 'ทำงานประจำวันโดยไม่เข้าหน้าตั้งค่า',
  palettePage: 'หน้า',
  paletteShowcase: 'จอตัวอย่าง',
  paletteCatalog: 'คอมโพเนนต์',
  paletteEmpty: 'ไม่พบรายการที่ตรงกับคำค้น',
  palettePlaceholder: 'พิมพ์ชื่อหน้า หรือชื่อคอมโพเนนต์',
  lightMode: 'โหมดสว่าง',
  darkMode: 'โหมดมืด',
  close: 'ปิด',
} as const;

const en: Record<keyof typeof th, string> = {
  skipToContent: 'Skip to content',
  productName: 'Enterprise Shell',
  workspace: 'Workspace',
  signOut: 'Sign out',
  openMenu: 'Open menu',
  collapseMenu: 'Collapse menu',
  closeMenu: 'Close menu',
  toggleTheme: 'Toggle light/dark mode',
  cycleTemplate: 'Cycle color theme',
  commandPalette: 'Search pages and components',
  commandHint: 'Ctrl K',
  footerMeta: 'Workspace',
  catalogFooter: 'Component catalog',
  loading: 'Loading',
  retry: 'Try again',
  emptyTitle: 'No items yet',
  errorTitle: 'Could not load data',
  forbiddenTitle: 'You cannot open this page',
  forbiddenBody: 'This account cannot open that page. Go back home or contact an administrator.',
  forbiddenLead: 'This account does not include that page.',
  notFoundTitle: 'Page not found',
  notFoundBody: 'This route is not in the template. Check the address or go back home.',
  notFoundLead: 'Check the address and try again',
  backHome: 'Back to home',
  loginTitle: 'Sign in',
  loginLead: 'Choose a demo role to preview menus and permissions.',
  loginAction: 'Enter demo',
  loginEyebrow: 'Enterprise template',
  roleLabel: 'Role',
  settingsTitle: 'Settings',
  settingsLead: 'Theme, density, language, motion, notices, and the demo profile.',
  settingsSaved: 'Changes on this page stay in this browser.',
  profile: 'Profile',
  profileLead: 'Template demo account',
  name: 'Name',
  role: 'Role',
  theme: 'Theme',
  themeLead: 'Light, dark, and color sets',
  useLight: 'Use light mode',
  useDark: 'Use dark mode',
  density: 'Density',
  densityLead: 'Spacing across the workspace',
  comfortable: 'Comfortable',
  compact: 'Compact',
  language: 'Language',
  languageLead: 'Shell, sign-in, and settings copy',
  thai: 'ไทย',
  english: 'English',
  motion: 'Motion',
  motionLead: 'Page, drawer, and search movement',
  motionSystem: 'Match system',
  motionReduce: 'Reduce motion',
  motionFull: 'Full motion',
  notices: 'Notices',
  noticesLead: 'Toasts after save or error',
  showNotices: 'Show notices',
  navHome: 'Home',
  navRecords: 'Records',
  navCatalog: 'Components',
  navShowcase: 'Showcase',
  navSettings: 'Settings',
  navWorkspace: 'Workspace',
  roleAdmin: 'Admin',
  roleLead: 'Lead',
  roleMember: 'Member',
  roleAdminName: 'System admin',
  roleLeadName: 'Team lead',
  roleMemberName: 'Team member',
  roleAdminHint: 'Settings, catalog, and full access',
  roleLeadHint: 'Follow team work and open settings',
  roleMemberHint: 'Daily work without the settings page',
  palettePage: 'Page',
  paletteShowcase: 'Showcase',
  paletteCatalog: 'Component',
  paletteEmpty: 'No matching items',
  palettePlaceholder: 'Type a page or component name',
  lightMode: 'Light mode',
  darkMode: 'Dark mode',
  close: 'Close',
};

export const messages = th;
export type MessageKey = keyof typeof th;

const dictionaries = { th, en } as const;

export const localeSignal = signal<Locale>(readLocale());

export function t(key: MessageKey): string {
  return dictionaries[localeSignal()][key];
}

export function setLocale(locale: Locale): void {
  localeSignal.set(locale);
  applyLocale(locale);
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* ignore */
  }
}

export function applyLocale(locale: Locale = localeSignal()): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
}

function readLocale(): Locale {
  if (typeof localStorage === 'undefined') return 'th';
  return localStorage.getItem(LOCALE_KEY) === 'en' ? 'en' : 'th';
}

applyLocale();
