const THAI_PHONE = /^0[0-9]{8,9}$/;
const THAI_ID = /^[0-9]{13}$/;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function normalizeThaiPhone(value: string): string {
  const digits = digitsOnly(value);
  if (digits.startsWith('66') && digits.length >= 11) return `0${digits.slice(2)}`;
  return digits;
}

export function isThaiPhone(value: string): boolean {
  if (!value.trim()) return true;
  return THAI_PHONE.test(normalizeThaiPhone(value));
}

export function isThaiNationalId(value: string): boolean {
  if (!value.trim()) return true;
  const id = digitsOnly(value);
  if (!THAI_ID.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(id[i]) * (13 - i);
  }
  return Number(id[12]) === (11 - (sum % 11)) % 10;
}

export function thaiPhoneError(value: string, message = 'กรอกเบอร์โทร 9–10 หลักที่ขึ้นต้นด้วย 0'): string {
  return isThaiPhone(value) ? '' : message;
}

export function thaiNationalIdError(value: string, message = 'กรอกเลขบัตรประชาชน 13 หลักที่ถูกต้อง'): string {
  return isThaiNationalId(value) ? '' : message;
}
