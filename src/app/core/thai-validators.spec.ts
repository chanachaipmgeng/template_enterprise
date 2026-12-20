import { isThaiNationalId, isThaiPhone, thaiNationalIdError, thaiPhoneError } from './thai-validators';

function thaiId(prefix12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(prefix12[i]) * (13 - i);
  return `${prefix12}${(11 - (sum % 11)) % 10}`;
}

describe('thai validators', () => {
  it('accepts local and +66 phone numbers', () => {
    expect(isThaiPhone('081-234-5678')).toBe(true);
    expect(isThaiPhone('+66 81 234 5678')).toBe(true);
    expect(isThaiPhone('12345')).toBe(false);
    expect(thaiPhoneError('0812345678')).toBe('');
  });

  it('checks the Thai national ID checksum', () => {
    const valid = thaiId('110170020345');
    const invalid = `${valid.slice(0, 12)}${(Number(valid[12]) + 1) % 10}`;
    expect(isThaiNationalId(valid)).toBe(true);
    expect(isThaiNationalId(invalid)).toBe(false);
    expect(thaiNationalIdError('123')).toBe('กรอกเลขบัตรประชาชน 13 หลักที่ถูกต้อง');
  });
});
