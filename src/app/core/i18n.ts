export const messages = {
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
  notFoundTitle: 'ไม่พบหน้านี้',
  notFoundBody: 'เส้นทางนี้ไม่มีในเทมเพลต ตรวจที่อยู่หรือกลับไปที่หน้าแรก',
  backHome: 'กลับหน้าแรก',
  loginTitle: 'เข้าสู่ระบบ',
  loginLead: 'เลือกบทบาทเดโมเพื่อดูเมนูและสิทธิ์ของเทมเพลต',
  loginAction: 'เข้าใช้แบบเดโม',
  roleLabel: 'บทบาท',
  settingsTitle: 'ตั้งค่า',
  settingsLead: 'ธีม ความหนาแน่น การแจ้งเตือน และโปรไฟล์ของเทมเพลต',
} as const;

export type MessageKey = keyof typeof messages;

export function t(key: MessageKey): string {
  return messages[key];
}
