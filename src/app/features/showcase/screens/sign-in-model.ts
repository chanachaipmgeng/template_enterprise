/** Local checks for the showcase sign-in screen. Nothing here talks to a server. */

export interface SignInDraft {
  readonly username: string;
  readonly password: string;
  readonly dataset: string;
}

export interface SignInIssues {
  readonly username: string;
  readonly password: string;
  readonly dataset: string;
}

export type SignInField = keyof SignInIssues;

export const SIGN_IN_DATASETS: readonly { id: string; text: string }[] = [
  { id: 'shell-dev', text: 'องค์กรเชลล์ · พัฒนา' },
  { id: 'shell-demo', text: 'องค์กรเชลล์ · เดโม' },
];

export function datasetLabel(id: string): string {
  return SIGN_IN_DATASETS.find((item) => item.id === id)?.text ?? id;
}

export function signInIssues(draft: SignInDraft): SignInIssues {
  return {
    username: draft.username.trim() ? '' : 'กรุณาระบุชื่อผู้ใช้',
    password: draft.password ? '' : 'กรุณาระบุรหัสผ่าน',
    dataset: draft.dataset ? '' : 'กรุณาเลือกชุดข้อมูล',
  };
}

export function firstSignInIssue(issues: SignInIssues): SignInField | null {
  if (issues.username) return 'username';
  if (issues.password) return 'password';
  if (issues.dataset) return 'dataset';
  return null;
}

export function hasSignInIssue(issues: SignInIssues): boolean {
  return firstSignInIssue(issues) !== null;
}

export function resetAccountIssue(account: string): string {
  return account.trim() ? '' : 'กรุณาระบุชื่อผู้ใช้หรืออีเมล';
}
