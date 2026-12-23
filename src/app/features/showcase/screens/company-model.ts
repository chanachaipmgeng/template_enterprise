/** Tabs on the company showcase. History is the first panel, matching the source page. */
export const COMPANY_TABS = ['history', 'vision'] as const;

export type CompanyTab = (typeof COMPANY_TABS)[number];

export function isCompanyTab(value: string): value is CompanyTab {
  return (COMPANY_TABS as readonly string[]).includes(value);
}

/** Unknown or empty values fall back to the history tab. */
export function companyTab(value: string): CompanyTab {
  return isCompanyTab(value) ? value : 'history';
}
