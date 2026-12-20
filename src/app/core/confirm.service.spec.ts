import { TestBed } from '@angular/core/testing';
import { ConfirmService } from './confirm.service';

describe('ConfirmService', () => {
  it('resolves true when accepted and false when dismissed', async () => {
    const confirm = TestBed.inject(ConfirmService);
    const accepted = confirm.ask({ message: 'ลบรายการนี้หรือไม่' });
    expect(confirm.pending()?.message).toBe('ลบรายการนี้หรือไม่');
    confirm.accept();
    await expect(accepted).resolves.toBe(true);

    const dismissed = confirm.ask({ message: 'ยกเลิกหรือไม่' });
    confirm.dismiss();
    await expect(dismissed).resolves.toBe(false);
  });
});
