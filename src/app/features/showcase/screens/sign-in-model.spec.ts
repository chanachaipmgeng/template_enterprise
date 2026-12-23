import {
  datasetLabel,
  firstSignInIssue,
  hasSignInIssue,
  resetAccountIssue,
  signInIssues,
} from './sign-in-model';

describe('sign-in model', () => {
  it('asks for every empty field', () => {
    const issues = signInIssues({ username: '  ', password: '', dataset: '' });
    expect(issues.username).toBe('กรุณาระบุชื่อผู้ใช้');
    expect(issues.password).toBe('กรุณาระบุรหัสผ่าน');
    expect(issues.dataset).toBe('กรุณาเลือกชุดข้อมูล');
    expect(firstSignInIssue(issues)).toBe('username');
    expect(hasSignInIssue(issues)).toBe(true);
  });

  it('accepts a filled draft and names the dataset', () => {
    const issues = signInIssues({ username: ' ผู้ดูแล ', password: 'demo', dataset: 'shell-dev' });
    expect(hasSignInIssue(issues)).toBe(false);
    expect(firstSignInIssue(issues)).toBeNull();
    expect(datasetLabel('shell-dev')).toBe('องค์กรเชลล์ · พัฒนา');
  });

  it('asks for an account before a local reset request', () => {
    expect(resetAccountIssue('')).toBe('กรุณาระบุชื่อผู้ใช้หรืออีเมล');
    expect(resetAccountIssue(' ผู้ดูแล ')).toBe('');
  });
});
